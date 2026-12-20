import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import themePlugin from "@fullcalendar/react/themes/classic";

import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import "@fullcalendar/react/themes/classic/palette.css";

import api from "../api/axios";
import "../styles/calendar.css";

function formatTime(date) {
  return date.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(date) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}.${month}.${year}`;
}

function formatApiDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Calendar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [resources, setResources] = useState([]);
  const [selectedResourceId, setSelectedResourceId] = useState(
    location.state?.resourceId || ""
  );

  const [events, setEvents] = useState([]);

  const [isLoadingResources, setIsLoadingResources] = useState(true);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [error, setError] = useState("");

  const [calendarDate, setCalendarDate] = useState(null);
  const [calendarView, setCalendarView] = useState("week");

  const [showCalendar, setShowCalendar] = useState(false);
  const [selectionStart, setSelectionStart] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectionMessage, setSelectionMessage] = useState("");

  const selectedResource =
    resources.find(
      (resource) => String(resource.id) === String(selectedResourceId)
    ) || resources[0];

  // Загрузка ресурсов из базы данных
  useEffect(() => {
    async function fetchResources() {
      try {
        setIsLoadingResources(true);

        const response = await api.get("resources/");

        const loadedResources = response.data;

        setResources(loadedResources);

        // Сохраняем выбранный ресурс из каталога
        const resourceFromNavigation = loadedResources.find(
          (resource) =>
            String(resource.id) === String(location.state?.resourceId) ||
            resource.name === location.state?.resource
        );

        if (resourceFromNavigation) {
          setSelectedResourceId(resourceFromNavigation.id);
        } else if (loadedResources.length > 0) {
          setSelectedResourceId(loadedResources[0].id);
        }
      } catch (error) {
        console.error("Ошибка загрузки ресурсов:", error);

        setError("Не удалось загрузить список ресурсов.");
      } finally {
        setIsLoadingResources(false);
      }
    }

    fetchResources();
  }, []);

  // Загрузка занятых интервалов из календаря Django
  useEffect(() => {
    if (!calendarDate || !selectedResourceId || !showCalendar) {
      return;
    }

    async function fetchEvents() {
      try {
        setIsLoadingEvents(true);
        setError("");

        const response = await api.get("calendar/", {
          params: {
            view: calendarView,
            date: calendarDate,
            resource: selectedResourceId,
          },
        });

        const loadedEvents = response.data.map((event) => ({
          id: event.id,
          title: "Занято",
          start: event.start,
          end: event.end,
          resource: event.resource_name,
        }));

        setEvents(loadedEvents);
      } catch (error) {
        console.error("Ошибка загрузки календаря:", error);

        setError(
          error.response?.data?.detail ||
            "Не удалось загрузить расписание."
        );

        setEvents([]);
      } finally {
        setIsLoadingEvents(false);
      }
    }

    fetchEvents();
  }, [calendarDate, calendarView, selectedResourceId, showCalendar]);

  // Занятые интервалы выбранного ресурса
  const filteredEvents = events;

  // Смена ресурса
  function handleResourceChange(event) {
    setSelectedResourceId(event.target.value);

    setSelectedSlot(null);
    setSelectionStart(null);
    setSelectionMessage("");
  }

  // Открытие расписания
  function handleShowCalendar() {
    setShowCalendar(true);
  }

  // Обновление даты и вида календаря
  function handleDatesSet(info) {
    setCalendarDate(formatApiDate(info.view.currentStart));

    setCalendarView(
      info.view.type === "timeGridDay" ? "day" : "week"
    );
  }

  // Выбор интервала двумя кликами
  function handleDateClick(info) {
    if (info.view.type === "dayGridMonth") {
      return;
    }

    const clickedTime = info.date;

    // Проверяем, не занято ли выбранное время
    const occupied = filteredEvents.some((event) => {
      const start = new Date(event.start);
      const end = new Date(event.end);

      return clickedTime >= start && clickedTime < end;
    });

    if (occupied) {
      setSelectionMessage(
        "Это время уже занято. Выберите свободное время."
      );
      return;
    }

    // Первый клик — начало интервала
    if (!selectionStart) {
      setSelectionStart(clickedTime);
      setSelectedSlot(null);
      setSelectionMessage("Теперь выберите время окончания.");
      return;
    }

    // Второй клик — конец выбранной ячейки
    const clickedEnd = new Date(
      clickedTime.getTime() + 30 * 60000
    );

    if (clickedEnd <= selectionStart) {
      setSelectionMessage(
        "Время окончания должно быть позже начала."
      );
      return;
    }

    // Проверяем пересечение с занятыми интервалами
    const overlaps = filteredEvents.some((event) => {
      const start = new Date(event.start);
      const end = new Date(event.end);

      return selectionStart < end && clickedEnd > start;
    });

    if (overlaps) {
      setSelectionMessage(
        "Выбранный интервал пересекается с занятым временем."
      );
      return;
    }

    setSelectedSlot({
      start: selectionStart,
      end: clickedEnd,
    });

    setSelectionStart(null);
    setSelectionMessage("");
  }

  // Подсказка при наведении на занятое время
  function handleEventDidMount(info) {
    const start = info.event.start;
    const end = info.event.end;

    if (start && end) {
      info.el.setAttribute(
        "title",
        `Занято: ${formatTime(start)}–${formatTime(end)}`
      );
    }
  }

  // Подсветка времени при наведении
  function handleDayLaneDidMount(info) {
    const lane = info.el;

    lane.style.position = "relative";

    const indicator = document.createElement("div");
    indicator.className = "calendar-hover-indicator";

    lane.appendChild(indicator);

    function handleMouseMove(event) {
      const rect = lane.getBoundingClientRect();

      if (rect.height <= 0) {
        return;
      }

      const slotCount = 26;
      const slotHeight = rect.height / slotCount;

      const mouseY = event.clientY - rect.top;
      const slotIndex = Math.floor(mouseY / slotHeight);

      if (slotIndex < 0 || slotIndex >= slotCount) {
        indicator.style.display = "none";
        return;
      }

      indicator.style.top = `${slotIndex * slotHeight}px`;
      indicator.style.height = `${slotHeight}px`;
      indicator.style.display = "block";
    }

    function handleMouseLeave() {
      indicator.style.display = "none";
    }

    lane.addEventListener("mousemove", handleMouseMove);
    lane.addEventListener("mouseleave", handleMouseLeave);

    lane.__hoverCleanup = () => {
      lane.removeEventListener("mousemove", handleMouseMove);
      lane.removeEventListener("mouseleave", handleMouseLeave);
    };
  }

  // Очистка обработчиков
  function handleDayLaneWillUnmount(info) {
    info.el.__hoverCleanup?.();
  }

  // Переход к форме бронирования
  function handleContinue() {
    if (!selectedSlot || !selectedResource) {
      return;
    }

    navigate("/booking", {
      state: {
        resource: selectedResource.name,
        resourceId: selectedResource.id,
        date: formatApiDate(selectedSlot.start),
        startTime: formatTime(selectedSlot.start),
        endTime: formatTime(selectedSlot.end),
      },
    });
  }

  // События для подсветки выбранного времени
  const selectionEvents = [];

  if (selectionStart) {
    selectionEvents.push({
      title: "Начало бронирования",
      start: selectionStart,
      end: new Date(selectionStart.getTime() + 30 * 60000),
      display: "background",
      backgroundColor: "#a8d8bd",
      borderColor: "#a8d8bd",
    });
  }

  if (selectedSlot) {
    selectionEvents.push({
      title: "Выбрано",
      start: selectedSlot.start,
      end: selectedSlot.end,
      display: "background",
      backgroundColor: "#a8d8bd",
      borderColor: "#a8d8bd",
    });
  }

  if (isLoadingResources) {
    return (
      <div className="calendar-page">
        <p>Загружаем ресурсы...</p>
      </div>
    );
  }

  if (resources.length === 0) {
    return (
      <div className="calendar-page">
        <h2>Нет доступных ресурсов</h2>
        <p>
          Добавьте ресурсы через панель администратора.
        </p>
      </div>
    );
  }

  return (
    <div className="calendar-page">
      <div className="calendar-heading">
        <div>
          <p className="page-label">РАСПИСАНИЕ КОВОРКИНГА</p>
          <h1>Календарь занятости</h1>
          <p className="page-description">
            Выберите ресурс и свободный интервал времени.
          </p>
        </div>
      </div>

      <div className="calendar-resource-select">
        <label htmlFor="calendar-resource">
          Выберите ресурс
        </label>

        <select
          id="calendar-resource"
          value={selectedResourceId}
          onChange={handleResourceChange}
        >
          {resources.map((resource) => (
            <option key={resource.id} value={resource.id}>
              {resource.name}
            </option>
          ))}
        </select>
      </div>

      {!showCalendar && (
        <button
          className="show-calendar-button"
          onClick={handleShowCalendar}
        >
          Посмотреть расписание
        </button>
      )}

      {showCalendar && (
        <>
          <div className="calendar-legend">
            <div>
              <span className="legend-color busy-color"></span>
              Занято
            </div>

            <div>
              <span className="legend-color free-color"></span>
              Свободное время
            </div>
          </div>

          <p className="calendar-hint">
            Нажмите на свободное время дважды:
            сначала выберите начало, затем окончание интервала.
          </p>

          {selectionMessage && (
            <p className="calendar-selection-message">
              {selectionMessage}
            </p>
          )}

          {error && (
            <p className="calendar-selection-message">
              {error}
            </p>
          )}

          {isLoadingEvents && (
            <p className="calendar-hint">
              Загружаем расписание...
            </p>
          )}

          <div className="calendar-layout">
            <div className="calendar-container">
              <FullCalendar
                plugins={[
                  themePlugin,
                  dayGridPlugin,
                  timeGridPlugin,
                  interactionPlugin,
                ]}
                initialView="timeGridWeek"
                firstDay={1}
                headerToolbar={{
                  left: "prev,next today",
                  center: "title",
                  right: "dayGridMonth,timeGridWeek,timeGridDay",
                }}
                events={[...filteredEvents, ...selectionEvents]}
                datesSet={handleDatesSet}
                dateClick={handleDateClick}
                selectable={false}
                eventDidMount={handleEventDidMount}
                dayLaneDidMount={handleDayLaneDidMount}
                dayLaneWillUnmount={handleDayLaneWillUnmount}
                eventClick={() =>
                  setSelectionMessage(
                    `Это время занято для ресурса «${selectedResource.name}».`
                  )
                }
                slotMinTime="08:00:00"
                slotMaxTime="21:00:00"
                slotDuration="00:30:00"
                allDaySlot={false}
                height="auto"
                nowIndicator={true}
                weekends={true}
                eventTimeFormat={{
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                }}
              />
            </div>

            {selectedSlot && (
              <aside className="booking-summary">
                <div className="booking-summary-heading">
                  <p className="page-label">ВАШ ВЫБОР</p>
                  <h2>Бронирование</h2>
                </div>

                <div className="booking-summary-item">
                  <span>Ресурс</span>
                  <strong>{selectedResource.name}</strong>
                </div>

                <div className="booking-summary-item">
                  <span>Дата</span>
                  <strong>{formatDate(selectedSlot.start)}</strong>
                </div>

                <div className="booking-summary-item">
                  <span>Время</span>
                  <strong className="booking-summary-time">
                    {formatTime(selectedSlot.start)} —{" "}
                    {formatTime(selectedSlot.end)}
                  </strong>
                </div>

                <div className="booking-summary-duration">
                  <span>Продолжительность</span>
                  <strong>
                    {(selectedSlot.end - selectedSlot.start) / 3600000} ч.
                  </strong>
                </div>

                <button
                  className="booking-summary-button"
                  onClick={handleContinue}
                >
                  Продолжить
                </button>

                <button
                  className="booking-summary-reset"
                  onClick={() => {
                    setSelectedSlot(null);
                    setSelectionStart(null);
                    setSelectionMessage("");
                  }}
                >
                  Выбрать другое время
                </button>
              </aside>
            )}
          </div>

          {selectionStart && (
            <p className="calendar-hint">
              Начало: {formatTime(selectionStart)}.
              Теперь выберите окончание.
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default Calendar;
