import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearSuccessMessage } from "../features/hotels/hotelSlice";

function SuccessPopup() {
  const dispatch = useDispatch();
  const successMessage = useSelector((state) => state.hotels.successMessage);

  useEffect(() => {
    if (!successMessage) return;

    const timer = setTimeout(() => {
      dispatch(clearSuccessMessage());
    }, 3500);

    return () => clearTimeout(timer);
  }, [successMessage, dispatch]);

  if (!successMessage) return null;

  return (
    <div className="success-popup" role="status" aria-live="polite">
      <span className="success-popup-icon" aria-hidden="true">
        &#10003;
      </span>
      <span className="success-popup-text">{successMessage}</span>
      <button
        type="button"
        className="success-popup-close"
        aria-label="Close notification"
        onClick={() => dispatch(clearSuccessMessage())}
      >
        &times;
      </button>
    </div>
  );
}

export default SuccessPopup;
