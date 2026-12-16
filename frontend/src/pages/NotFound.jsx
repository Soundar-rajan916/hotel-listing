import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <>
      <Helmet>
        <title>Page Not Found | Hotel Listing</title>
        <meta
          name="description"
          content="The page you requested could not be found."
        />
      </Helmet>

      <div className="state-card not-found-card">
        <h1 className="page-title">404 - Page Not Found</h1>
        <p className="state-message not-found-message">
          The route you visited does not exist. Return to the hotel directory to
          browse or manage properties.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to Hotel Directory
        </Link>
      </div>
    </>
  );
}

export default NotFound;
