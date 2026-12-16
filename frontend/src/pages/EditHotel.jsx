import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import HotelForm from "../components/HotelForm";
import Loading from "../components/Loading";
import {
  clearHotelError,
  clearSelectedHotel,
  fetchHotelById,
  updateHotel,
} from "../features/hotels/hotelSlice";

function EditHotel() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { selectedHotel, loading, submitting, error } = useSelector(
    (state) => state.hotels
  );

  useEffect(() => {
    dispatch(clearHotelError());
    dispatch(fetchHotelById(id));
    return () => {
      dispatch(clearSelectedHotel());
    };
  }, [dispatch, id]);

  const handleSubmit = async (formData) => {
    try {
      await dispatch(updateHotel({ id, formData })).unwrap();
      navigate("/");
    } catch {
      // error is shown from redux state
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {selectedHotel?.title
            ? `Edit ${selectedHotel.title} | Hotel Listing`
            : "Edit Hotel | Hotel Listing"}
        </title>
        <meta
          name="description"
          content="Update hotel details, pricing, coordinates, and property image."
        />
      </Helmet>

      <div className="form-page-container">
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

        <div className="page-header">
          <div>
            <h1 className="page-title">Edit Hotel</h1>
            <p className="page-subtitle">
              Modify hotel information or upload a replacement image.
            </p>
          </div>
        </div>

        {loading ? (
          <Loading message="Loading hotel details..." />
        ) : error && !selectedHotel ? (
          <div className="state-card state-card-error" role="alert">
            <h2 className="state-title">Unable to Load Hotel</h2>
            <p className="state-message">{error}</p>
            <Link to="/" className="btn btn-secondary">
              Return to Directory
            </Link>
          </div>
        ) : !selectedHotel ? (
          <div className="state-card">
            <h2 className="state-title">Hotel Not Found</h2>
            <p className="state-message">
              The hotel you are trying to edit could not be found.
            </p>
            <Link to="/" className="btn btn-primary">
              Return to Directory
            </Link>
          </div>
        ) : (
          <HotelForm
            key={selectedHotel.id}
            initialData={selectedHotel}
            isEditMode={true}
            isSubmitting={submitting}
            serverError={error}
            onSubmit={handleSubmit}
            onCancel={() => navigate(`/hotels/${id}`)}
          />
        )}
      </div>
    </>
  );
}

export default EditHotel;
