from django.conf import settings
from django.db import models


class Resource(models.Model):
    class Type(models.TextChoices):
        WORKPLACE = "workplace", "Рабочее место"
        MEETING_ROOM = "meeting_room", "Переговорная"
        HALL = "hall", "Зал для мероприятий"

    name = models.CharField("Название", max_length=100)
    type = models.CharField("Тип", max_length=20, choices=Type.choices)
    capacity = models.PositiveIntegerField("Вместимость", default=1)
    is_available = models.BooleanField("Доступен", default=True)

    class Meta:
        ordering = ["id"]
        verbose_name = "Ресурс"
        verbose_name_plural = "Ресурсы"

    def __str__(self):
        return self.name


class Booking(models.Model):
    class Status(models.TextChoices):
        ACTIVE = "active", "Активна"
        CANCELLED = "cancelled", "Отменена"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="bookings",
        verbose_name="Пользователь",
    )
    resource = models.ForeignKey(
        Resource,
        on_delete=models.PROTECT,
        related_name="bookings",
        verbose_name="Ресурс",
    )
    date = models.DateField("Дата")
    start_time = models.TimeField("Начало")
    end_time = models.TimeField("Окончание")
    status = models.CharField(
        "Статус", max_length=10, choices=Status.choices, default=Status.ACTIVE
    )
    comment = models.CharField("Комментарий", max_length=255, blank=True)
    created_at = models.DateTimeField("Создана", auto_now_add=True)

    class Meta:
        ordering = ["-date", "-start_time"]
        verbose_name = "Бронирование"
        verbose_name_plural = "Бронирования"

    def __str__(self):
        return f"{self.resource} {self.date} {self.start_time}-{self.end_time}"
