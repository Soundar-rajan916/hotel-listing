import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import HotelForm from "../components/HotelForm";
import { clearHotelError, createHotel } from "../features/hotels/hotelSlice";

function AddHotel() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { submitting, error } = useSelector((state) => state.hotels);

  useEffect(() => {
    dispatch(clearHotelError());
  }, [dispatch]);

  const handleSubmit = async (formData) => {
    try {
      await dispatch(createHotel(formData)).unwrap();
      navigate("/");
    } catch {
      // error is shown from redux state
    }
  };

  return (
    <>
      <Helmet>
        <title>Add New Hotel | Hotel Listing</title>
        <meta
          name="description"
          content="Add a new hotel property with image upload, description, coordinates, and nightly rate."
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
            <h1 className="page-title">Add New Hotel</h1>
            <p className="page-subtitle">
              Fill in the property details and upload a cover image.
            </p>
          </div>
        </div>

        <HotelForm
          isEditMode={false}
          isSubmitting={submitting}
          serverError={error}
          onSubmit={handleSubmit}
          onCancel={() => navigate("/")}
        />
      </div>
    </>
  );
}

export default AddHotel;
