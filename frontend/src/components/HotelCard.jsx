import { Link, useNavigate } from "react-router-dom";
import { FALLBACK_HOTEL_IMAGE, getHotelImageUrl } from "../services/hotelApi";

function HotelCard({ hotel, onDeleteClick, isDeleting = false }) {
  const navigate = useNavigate();

  const formattedPrice = Number.isFinite(Number(hotel.price))
    ? Number(hotel.price).toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      })
    : hotel.price;

  const handleCardClick = (event) => {
    if (event.target.closest("a, button")) {
      return;
    }
    navigate(`/hotels/${hotel.id}`);
  };

  return (
    <article className="hotel-card" onClick={handleCardClick}>
      <div className="hotel-card-media">
        <img
          src={getHotelImageUrl(hotel.image)}
          alt={`${hotel.title} exterior and property view`}
          className="hotel-card-image"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = FALLBACK_HOTEL_IMAGE;
          }}
        />
        <span className="hotel-price-badge">₹{formattedPrice} / night</span>
      </div>

      <div className="hotel-card-body">
        <h2 className="hotel-card-title" title={hotel.title}>
          {hotel.title}
        </h2>
        <p className="hotel-card-desc">
          {hotel.description || "No description provided."}
        </p>

        <div className="hotel-card-actions">
          <Link
            to={`/hotels/${hotel.id}`}
            className="btn btn-outline-primary btn-sm"
          >
            View Details
          </Link>
          <Link
            to={`/hotels/${hotel.id}/edit`}
            className="btn btn-secondary btn-sm"
          >
            Edit
          </Link>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => onDeleteClick(hotel)}
            disabled={isDeleting}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

export default HotelCard;
