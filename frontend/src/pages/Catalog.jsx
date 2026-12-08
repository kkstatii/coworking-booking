
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/catalog.css";

const resources = [
  {
    id: 1,
    name: "Рабочее место №1",
    type: "Рабочее место",
    capacity: 1,
  },
  {
    id: 2,
    name: "Рабочее место №2",
    type: "Рабочее место",
    capacity: 1,
  },
  {
    id: 3,
    name: "Переговорная «Сириус»",
    type: "Переговорная",
    capacity: 6,
  },
  {
    id: 4,
    name: "Переговорная «Орион»",
    type: "Переговорная",
    capacity: 10,
  },
  {
    id: 5,
    name: "Конференц-зал",
    type: "Зал",
    capacity: 30,
  },
  {
    id: 6,
    name: "Лекционный зал",
    type: "Зал",
    capacity: 50,
  },
];

function Catalog() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("Все");
  const [minCapacity, setMinCapacity] = useState("");

  const filteredResources = resources.filter((resource) => {
    const matchesSearch = resource.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesType =
      selectedType === "Все" || resource.type === selectedType;

    const matchesCapacity =
      minCapacity === "" || resource.capacity >= Number(minCapacity);

    return matchesSearch && matchesType && matchesCapacity;
  });

  function handleSelectResource(resource) {
    navigate("/calendar", {
      state: { resource: resource.name },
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

      <div className="resource-grid">
        {filteredResources.length > 0 ? (
          filteredResources.map((resource) => (
            <article className="resource-card" key={resource.id}>
              <div className="resource-card-top">
                <span className="resource-type">{resource.type}</span>
              </div>

              <h2>{resource.name}</h2>

              <p className="resource-capacity">
                Вместимость: {resource.capacity} человек
              </p>

              <button
                className="resource-button"
                onClick={() => handleSelectResource(resource)}
              >
                Выбрать ресурс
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
    </div>
  );
}

export default Catalog;
