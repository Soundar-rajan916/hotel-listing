import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import ConfirmDelete from "../components/ConfirmDelete";
import Loading from "../components/Loading";
import { MAX_LAT, MAX_LNG, MIN_LAT, MIN_LNG } from "../constants";
import {
  clearHotelError,
  clearSelectedHotel,
  deleteHotel,
  fetchHotelById,
} from "../features/hotels/hotelSlice";
import { FALLBACK_HOTEL_IMAGE, getHotelImageUrl } from "../services/hotelApi";

// fix leaflet default marker icons in vite builds
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function HotelDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { selectedHotel, loading, deletingId, error } = useSelector(
    (state) => state.hotels
  );
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    dispatch(clearHotelError());
    dispatch(fetchHotelById(id));
    return () => {
      dispatch(clearSelectedHotel());
    };
  }, [dispatch, id]);

  const handleConfirmDelete = async () => {
    if (!selectedHotel) return;
    try {
      await dispatch(deleteHotel(selectedHotel.id)).unwrap();
      setConfirmOpen(false);
      navigate("/");
    } catch {
      setConfirmOpen(false);
    }
  };

  const lat = Number(selectedHotel?.latitude);
  const lng = Number(selectedHotel?.longitude);
  const hasValidCoordinates =
    selectedHotel !== null &&
    selectedHotel.latitude !== null &&
    selectedHotel.latitude !== undefined &&
    selectedHotel.longitude !== null &&
    selectedHotel.longitude !== undefined &&
    Number.isFinite(lat) &&
    lat >= MIN_LAT &&
    lat <= MAX_LAT &&
    Number.isFinite(lng) &&
    lng >= MIN_LNG &&
    lng <= MAX_LNG;

  const formattedPrice =
    selectedHotel && Number.isFinite(Number(selectedHotel.price))
      ? Number(selectedHotel.price).toLocaleString("en-IN", {
          maximumFractionDigits: 2,
        })
      : selectedHotel?.price;

  return (
    <>
      <Helmet>
        <title>
          {selectedHotel?.title
            ? `${selectedHotel.title} | Hotel Listing`
            : "Hotel Details | Hotel Listing"}
        </title>
        <meta
          name="description"
          content={
            selectedHotel?.description
              ? selectedHotel.description.slice(0, 155)
              : "View complete hotel details, pricing, and exact map location."
          }
        />
      </Helmet>

      <div className="details-page-container">
        <Link to="/" className="back-link">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          <span>Back</span>
        </Link>

      {loading ? (
        <Loading message="Loading hotel details..." />
      ) : error && !selectedHotel ? (
        <div className="state-card state-card-error" role="alert">
          <h2 className="state-title">Unable to Load Hotel</h2>
          <p className="state-message">{error}</p>
          <div className="state-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => dispatch(fetchHotelById(id))}
            >
              Retry
            </button>
            <Link to="/" className="btn btn-secondary">
              Back to Directory
            </Link>
          </div>
        </div>
      ) : !selectedHotel ? (
        <div className="state-card">
          <h2 className="state-title">Hotel Not Found</h2>
          <p className="state-message">
            The requested hotel record does not exist or may have been removed.
          </p>
          <Link to="/" className="btn btn-primary">
            Back to Directory
          </Link>
        </div>
      ) : (
        <div className="details-layout">
          <article className="details-card">
            <img
              src={getHotelImageUrl(selectedHotel.image)}
              alt={`${selectedHotel.title} property photo`}
              className="details-hero-image"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = FALLBACK_HOTEL_IMAGE;
              }}
            />
            <div className="details-body">
              {error && (
                <div className="inline-alert inline-alert-error" role="alert">
                  {error}
                </div>
              )}

              <div className="details-header-row">
                <h1 className="details-title">{selectedHotel.title}</h1>
                <span className="details-price-pill">
                  ₹{formattedPrice} / night
                </span>
              </div>

              <p className="details-description">{selectedHotel.description}</p>

              <div className="details-meta-grid">
                <div>
                  <span className="meta-item-label">Latitude</span>
                  <span className="meta-item-value">
                    {hasValidCoordinates ? lat.toFixed(6) : "N/A"}
                  </span>
                </div>
                <div>
                  <span className="meta-item-label">Longitude</span>
                  <span className="meta-item-value">
                    {hasValidCoordinates ? lng.toFixed(6) : "N/A"}
                  </span>
                </div>
              </div>

              <div className="details-actions">
                <Link
                  to={`/hotels/${selectedHotel.id}/edit`}
                  className="btn btn-primary"
                >
                  Edit Hotel
                </Link>
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={() => setConfirmOpen(true)}
                  disabled={Boolean(deletingId)}
                >
                  Delete Hotel
                </button>
              </div>
            </div>
          </article>

          <aside className="map-card">
            <h2 className="map-card-title">Location Map</h2>
            {hasValidCoordinates ? (
              <>
                <p className="map-card-coords">
                  Coordinates: {lat.toFixed(5)}, {lng.toFixed(5)}
                </p>
                <div className="hotel-map-container">
                  <MapContainer
                    key={`${selectedHotel.id}-${lat}-${lng}`}
                    center={[lat, lng]}
                    zoom={14}
                    scrollWheelZoom={false}
                    className="hotel-leaflet-map"
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={[lat, lng]}>
                      <Popup>
                        <strong>{selectedHotel.title}</strong>
                      </Popup>
                    </Marker>
                  </MapContainer>
                </div>
              </>
            ) : (
              <p className="map-empty-message">
                Valid coordinates are not available for this hotel.
              </p>
            )}
          </aside>
        </div>
      )}

      <ConfirmDelete
        isOpen={confirmOpen}
        hotelTitle={selectedHotel?.title}
        isDeleting={Boolean(deletingId)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
      </div>
    </>
  );
}

export default HotelDetails;
