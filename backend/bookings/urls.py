from django.urls import path

from . import views

urlpatterns = [
    path("auth/register/", views.register),
    path("auth/login/", views.login),
    path("auth/me/", views.me),
    path("resources/", views.resource_list),
    path("bookings/", views.booking_list),
    path("bookings/<int:pk>/", views.booking_detail),
    path("bookings/<int:pk>/cancel/", views.booking_cancel),
    path("calendar/", views.calendar_view),
    path("resources/<int:pk>/free-slots/", views.free_slots),
    path("reports/", views.report),
]
