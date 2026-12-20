from django.contrib.auth import authenticate
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from .models import Resource
from .serializers import ResourceSerializer
from .serializers import RegisterSerializer, UserSerializer
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import PermissionDenied
from .models import Booking
from .serializers import BookingSerializer
from datetime import date as date_type, time, timedelta
from django.db.models import Count, DurationField, ExpressionWrapper, F, Q, Sum


def auth_response(user, status=200):
    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {"token": token.key, "user": UserSerializer(user).data}, status=status
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    return auth_response(user, status=201)


@api_view(["POST"])
@permission_classes([AllowAny])
def login(request):
    user = authenticate(
        username=request.data.get("username"),
        password=request.data.get("password"),
    )
    if user is None:
        return Response({"detail": "Неверный логин или пароль"}, status=400)
    return auth_response(user)


@api_view(["GET", "PATCH"])
def me(request):
    if request.method == "PATCH":
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
    return Response(UserSerializer(request.user).data)

@api_view(["GET"])
def resource_list(request):
    resources = Resource.objects.all()
    params = request.query_params

    search = params.get("search")
    if search:
        resources = resources.filter(name__icontains=search)

    type_ = params.get("type")
    if type_:
        if type_ not in Resource.Type.values:
            return Response({"type": ["Допустимые значения: workplace, meeting_room, hall"]}, status=400)
        resources = resources.filter(type=type_)

    min_capacity = params.get("min_capacity")
    if min_capacity:
        if not min_capacity.isdigit():
            return Response({"min_capacity": ["Нужно целое число"]}, status=400)
        resources = resources.filter(capacity__gte=int(min_capacity))

    available = params.get("available")
    if available:
        if available not in ("true", "false"):
            return Response({"available": ["Допустимые значения: true, false"]}, status=400)
        resources = resources.filter(is_available=(available == "true"))

    return Response(ResourceSerializer(resources, many=True).data)

def check_booking(resource, date, start, end, exclude_pk=None):
    """Возвращает текст ошибки или None, если бронировать можно."""
    if not resource.is_available:
        return "Ресурс недоступен для бронирования"
    conflicts = Booking.objects.filter(
        resource=resource,
        date=date,
        status=Booking.Status.ACTIVE,
        start_time__lt=end,
        end_time__gt=start,
    )
    if exclude_pk:
        conflicts = conflicts.exclude(pk=exclude_pk)
    if conflicts.exists():
        return "Ресурс уже занят на это время"
    return None


def save_booking(request, booking, message):
    """Создание (booking=None) или изменение брони с проверкой пересечений."""
    resource_id = request.data.get("resource")
    if resource_id is None and booking:
        resource_id = booking.resource_id

    with transaction.atomic():
        # блокируем строку ресурса, чтобы два запроса одновременно
        # не создали пересекающиеся брони
        if str(resource_id).isdigit():
            Resource.objects.select_for_update().filter(pk=int(resource_id)).first()

        serializer = BookingSerializer(
            booking, data=request.data, partial=booking is not None
        )
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        def pick(field):
            return data.get(field, getattr(booking, field, None))

        error = check_booking(
            pick("resource"), pick("date"), pick("start_time"), pick("end_time"),
            exclude_pk=booking.pk if booking else None,
        )
        if error:
            return Response({"detail": error}, status=400)

        saved = serializer.save(user=request.user) if booking is None else serializer.save()

    return Response(
        {"message": message, "booking": BookingSerializer(saved).data},
        status=201 if booking is None else 200,
    )


def get_booking_or_403(request, pk):
    booking = get_object_or_404(Booking.objects.select_related("resource", "user"), pk=pk)
    if not request.user.is_staff and booking.user_id != request.user.id:
        raise PermissionDenied("Нет прав на это бронирование")
    return booking


@api_view(["GET", "POST"])
def booking_list(request):
    if request.method == "POST":
        return save_booking(request, None, "Бронирование создано")
    bookings = Booking.objects.select_related("resource", "user")
    if not request.user.is_staff:
        bookings = bookings.filter(user=request.user)
    return Response(BookingSerializer(bookings, many=True).data)


@api_view(["PATCH"])
def booking_detail(request, pk):
    booking = get_booking_or_403(request, pk)
    if booking.status == Booking.Status.CANCELLED:
        return Response({"detail": "Отменённую бронь нельзя изменить"}, status=400)
    return save_booking(request, booking, "Бронирование изменено")


@api_view(["POST"])
def booking_cancel(request, pk):
    booking = get_booking_or_403(request, pk)
    if booking.status == Booking.Status.CANCELLED:
        return Response({"detail": "Бронь уже отменена"}, status=400)
    booking.status = Booking.Status.CANCELLED
    booking.save(update_fields=["status"])
    return Response(
        {"message": "Бронирование отменено", "booking": BookingSerializer(booking).data}
    )

WORK_START = time(8, 0)
WORK_END = time(21, 0)


def parse_date(value):
    try:
        return date_type.fromisoformat(value)
    except (TypeError, ValueError):
        return None


@api_view(["GET"])
def calendar_view(request):
    params = request.query_params

    view = params.get("view", "week")
    if view not in ("day", "week"):
        return Response({"view": ["Допустимые значения: day, week"]}, status=400)

    day = parse_date(params.get("date"))
    if day is None:
        return Response({"date": ["Нужна дата в формате ГГГГ-ММ-ДД"]}, status=400)

    if view == "week":
        first = day - timedelta(days=day.weekday())  # понедельник
        last = first + timedelta(days=6)
    else:
        first = last = day

    bookings = Booking.objects.select_related("resource").filter(
        status=Booking.Status.ACTIVE, date__range=(first, last)
    )

    resource = params.get("resource")
    if resource:
        if not resource.isdigit():
            return Response({"resource": ["Нужно целое число"]}, status=400)
        bookings = bookings.filter(resource_id=int(resource))

    bookings = bookings.order_by("date", "start_time")
    return Response([
        {
            "id": b.id,
            "resource": b.resource_id,
            "resource_name": b.resource.name,
            "start": f"{b.date.isoformat()}T{b.start_time.strftime('%H:%M:%S')}",
            "end": f"{b.date.isoformat()}T{b.end_time.strftime('%H:%M:%S')}",
        }
        for b in bookings
    ])


@api_view(["GET"])
def free_slots(request, pk):
    resource = get_object_or_404(Resource, pk=pk)

    day = parse_date(request.query_params.get("date"))
    if day is None:
        return Response({"date": ["Нужна дата в формате ГГГГ-ММ-ДД"]}, status=400)

    if not resource.is_available:
        return Response([])

    busy = Booking.objects.filter(
        resource=resource, date=day, status=Booking.Status.ACTIVE
    ).order_by("start_time")

    slots = []
    cursor = WORK_START
    for b in busy:
        gap_end = min(b.start_time, WORK_END)
        if gap_end > cursor:
            slots.append({"start": cursor.strftime("%H:%M"), "end": gap_end.strftime("%H:%M")})
        cursor = max(cursor, b.end_time)
    if cursor < WORK_END:
        slots.append({"start": cursor.strftime("%H:%M"), "end": WORK_END.strftime("%H:%M")})

    return Response(slots)

@api_view(["GET"])
@permission_classes([IsAdminUser])
def report(request):
    params = request.query_params

    period = Q()
    for name, lookup in (
        ("date_from", "bookings__date__gte"),
        ("date_to", "bookings__date__lte"),
    ):
        value = params.get(name)
        if value:
            parsed = parse_date(value)
            if parsed is None:
                return Response({name: ["Нужна дата в формате ГГГГ-ММ-ДД"]}, status=400)
            period &= Q(**{lookup: parsed})

    active = Q(bookings__status=Booking.Status.ACTIVE) & period
    cancelled = Q(bookings__status=Booking.Status.CANCELLED) & period
    duration = ExpressionWrapper(
        F("bookings__end_time") - F("bookings__start_time"),
        output_field=DurationField(),
    )

    resources = Resource.objects.annotate(
        bookings_count=Count("bookings", filter=active),
        cancellations_count=Count("bookings", filter=cancelled),
        total_time=Sum(duration, filter=active),
    ).order_by("id")

    return Response([
        {
            "resource_id": r.id,
            "resource_name": r.name,
            "bookings_count": r.bookings_count,
            "cancellations_count": r.cancellations_count,
            "total_hours": round(r.total_time.total_seconds() / 3600, 2) if r.total_time else 0,
        }
        for r in resources
    ])
