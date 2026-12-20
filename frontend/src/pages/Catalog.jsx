import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "../styles/catalog.css";

function Catalog() {
  const navigate = useNavigate();

  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("Все");
  const [minCapacity, setMinCapacity] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Получение ресурсов с сервера
  useEffect(() => {
    async function fetchResources() {
      try {
        setIsLoading(true);
        setError("");

        const response = await api.get("resources/");

        setResources(response.data);
      } catch (error) {
        console.error("Ошибка загрузки ресурсов:", error);

        setError(
          error.response?.data?.detail ||
            "Не удалось загрузить каталог ресурсов."
        );
      } finally {
        setIsLoading(false);
      }
    }

    fetchResources();
  }, []);

  // Фильтрация ресурсов
  const filteredResources = resources.filter((resource) => {
    const matchesSearch = resource.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const typeMap = {
      "Рабочее место": "workplace",
      Переговорная: "meeting_room",
      Зал: "hall",
    };

    const matchesType =
      selectedType === "Все" ||
      resource.type === typeMap[selectedType];

    const matchesCapacity =
      minCapacity === "" ||
      resource.capacity >= Number(minCapacity);

    return matchesSearch && matchesType && matchesCapacity;
  });

  // Переход к календарю выбранного ресурса
  function handleSelectResource(resource) {
    navigate("/calendar", {
      state: {
        resource: resource.name,
        resourceId: resource.id,
        selectedResource: resource,
      },
    });
  }

  return (
    <div className="catalog-page">
      <div className="catalog-heading">
        <div>
          <p className="page-label">ПРОСТРАНСТВО ДЛЯ РАБОТЫ</p>
          <h1>Каталог ресурсов</h1>
          <p className="page-description">
            Выберите подходящее место для работы или встречи.
          </p>
        </div>

        <div className="resources-count">
          <span>{filteredResources.length}</span>
          <p>ресурсов найдено</p>
        </div>
      </div>

      <div className="filters">
        <div className="filter-field search-field">
          <label htmlFor="resource-search">Поиск</label>
          <input
            id="resource-search"
            type="text"
            placeholder="Название ресурса..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="resource-type">Тип ресурса</label>
          <select
            id="resource-type"
            value={selectedType}
            onChange={(event) => setSelectedType(event.target.value)}
          >
            <option value="Все">Все типы</option>
            <option value="Рабочее место">Рабочие места</option>
            <option value="Переговорная">Переговорные</option>
            <option value="Зал">Залы</option>
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="resource-capacity">Вместимость от</label>
          <input
            id="resource-capacity"
            type="number"
            min="1"
            placeholder="Например, 5"
            value={minCapacity}
            onChange={(event) => setMinCapacity(event.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="empty-results">
          <p>Загружаем ресурсы...</p>
        </div>
      ) : error ? (
        <div className="empty-results">
          <h2>Не удалось загрузить каталог</h2>
          <p>{error}</p>
        </div>
      ) : (
        <div className="resource-grid">
          {filteredResources.length > 0 ? (
            filteredResources.map((resource) => (
              <article className="resource-card" key={resource.id}>
                <div className="resource-card-top">
                  <span className="resource-type">
                    {resource.type_display}
                  </span>
                </div>

                <h2>{resource.name}</h2>

                <p className="resource-capacity">
                  Вместимость: {resource.capacity} человек
                </p>

                <button
                  className="resource-button"
                  onClick={() => handleSelectResource(resource)}
                  disabled={!resource.is_available}
                >
                  {resource.is_available
                    ? "Выбрать ресурс"
                    : "Недоступен"}
                </button>
              </article>
            ))
          ) : (
            <div className="empty-results">
              <h2>Ничего не найдено</h2>
              <p>Попробуйте изменить параметры поиска.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Catalog;