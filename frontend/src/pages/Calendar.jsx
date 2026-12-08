
import { useState } from "react";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import interactionPlugin from "@fullcalendar/react/interaction";

import "../styles/calendar.css";

import themePlugin from "@fullcalendar/react/themes/classic";

import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import "@fullcalendar/react/themes/classic/palette.css";

// Временные демонстрационные бронирования
const events = [
  {
    title: "Рабочее место №1",
    start: "2026-12-09T10:00:00",
    end: "2026-12-09T12:00:00",
  },
  {
    title: "Переговорная «Сириус»",
    start: "2026-12-09T13:00:00",
    end: "2026-12-09T15:00:00",
  },
  {
    title: "Конференц-зал",
    start: "2026-12-10T11:00:00",
    end: "2026-12-10T14:00:00",
  },
  {
    title: "Переговорная «Орион»",
    start: "2026-12-11T09:00:00",
    end: "2026-12-11T11:00:00",
  },
];

function Calendar() {
  const [selectedSlot, setSelectedSlot] = useState(null);

  function handleDateClick(info) {
    setSelectedSlot(info.date);
  }

  function handleEventClick(info) {
    alert(`Это время занято: ${info.event.title}`);
  }

  return (
    <div className="calendar-page">
      <div className="calendar-heading">
        <div>
          <p className="page-label">РАСПИСАНИЕ КОВОРКИНГА</p>
          <h1>Календарь занятости</h1>
          <p className="page-description">
            Посмотрите занятость ресурсов и выберите свободное время.
          </p>
        </div>
      </div>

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
          buttonText={{
            today: "Сегодня",
            month: "Месяц",
            week: "Неделя",
            day: "День",
          }}
          events={events}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          slotMinTime="08:00:00"
          slotMaxTime="21:00:00"
          slotDuration="00:30:00"
          allDaySlot={false}
          height="auto"
          nowIndicator={true}
          selectable={false}
          weekends={true}
          eventTimeFormat={{
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }}
        />
      </div>

      {selectedSlot && (
        <div className="selected-slot">
          <div>
            <h2>Выбранное время</h2>
            <p>
              {selectedSlot.toLocaleString("ru-RU", {
                dateStyle: "long",
                timeStyle: "short",
              })}
            </p>
          </div>

          <button
            onClick={() =>
              alert("Переход к форме бронирования добавим следующим этапом.")
            }
          >
            Продолжить
          </button>
        </div>
      )}
    </div>
  );
}

export default Calendar;
