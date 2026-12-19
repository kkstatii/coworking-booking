from django.contrib import admin

from .models import Booking, Resource


@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):
    list_display = ("name", "type", "capacity", "is_available")
    list_filter = ("type", "is_available")
    search_fields = ("name",)


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("resource", "user", "date", "start_time", "end_time", "status")
    list_filter = ("status", "resource")
    search_fields = ("user__username", "resource__name")
