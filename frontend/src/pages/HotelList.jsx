import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import ConfirmDelete from "../components/ConfirmDelete";
import HotelCard from "../components/HotelCard";
import Loading from "../components/Loading";
import Pagination from "../components/Pagination";
import PriceFilter from "../components/PriceFilter";
import SearchBar from "../components/SearchBar";
import { ITEMS_PER_PAGE, SEARCH_DEBOUNCE_MS } from "../constants";
import {
  clearHotelError,
  deleteHotel,
  fetchHotels,
} from "../features/hotels/hotelSlice";
import { useDebounce } from "../hooks/useDebounce";

function HotelList() {
  const dispatch = useDispatch();
  const { hotels, loading, deletingId, error, total, page, totalPages } =
    useSelector((state) => state.hotels);

  const [searchText, setSearchText] = useState("");
  const debouncedSearch = useDebounce(searchText, SEARCH_DEBOUNCE_MS);

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [hotelToDelete, setHotelToDelete] = useState(null);

  useEffect(() => {
    dispatch(clearHotelError());
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      fetchHotels({
        search: debouncedSearch,
        minPrice,
        maxPrice,
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      })
    );
  }, [dispatch, debouncedSearch, minPrice, maxPrice, currentPage]);

  const reloadHotels = (targetPage = currentPage) => {
    dispatch(
      fetchHotels({
        search: debouncedSearch,
        minPrice,
        maxPrice,
        page: targetPage,
        limit: ITEMS_PER_PAGE,
      })
    );
  };

  // go back to first page when filters change
  const handleSearchChange = (value) => {
    setSearchText(value);
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setSearchText("");
    setCurrentPage(1);
  };

  const handleApplyPriceFilter = (range) => {
    setMinPrice(range.minPrice);
    setMaxPrice(range.maxPrice);
    setCurrentPage(1);
  };

  const handleClearPriceFilter = () => {
    setMinPrice("");
    setMaxPrice("");
    setCurrentPage(1);
  };

  const handleClearAllFilters = () => {
    setSearchText("");
    setMinPrice("");
    setMaxPrice("");
    setCurrentPage(1);
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) {
      return;
    }
    setCurrentPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = async () => {
    if (!hotelToDelete) return;

    try {
      const wasLastItemOnPage = hotels.length === 1;
      await dispatch(deleteHotel(hotelToDelete.id)).unwrap();
      setHotelToDelete(null);

      if (wasLastItemOnPage && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        reloadHotels(currentPage);
      }
    } catch {
      setHotelToDelete(null);
    }
  };

  const hasActiveFilters =
    searchText.trim() !== "" || minPrice !== "" || maxPrice !== "";

  return (
    <>
      <Helmet>
        <title>Hotels Directory | Hotel Listing</title>
        <meta
          name="description"
          content="Browse, search, filter, and manage hotel properties with real-time pricing, descriptions, and location maps."
        />
      </Helmet>

      <div className="directory-layout">
        <aside className="toolbar-card" aria-label="Search and price filters">
          <SearchBar
            value={searchText}
            onChange={handleSearchChange}
            onClear={handleClearSearch}
          />
          <PriceFilter
            key={`${minPrice}-${maxPrice}`}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onApply={handleApplyPriceFilter}
            onClear={handleClearPriceFilter}
          />
        </aside>

        <div className="directory-results">
          <section className="page-header">
            <div>
              <h1 className="page-title">Hotel Directory</h1>
              <p className="page-subtitle">
                Manage properties, pricing, and locations in one place.
              </p>
            </div>
            {!loading && !error && (
              <div className="results-summary">
                Showing {hotels.length} of {total} {total === 1 ? "hotel" : "hotels"}
              </div>
            )}
          </section>

          {error && hotels.length > 0 && (
            <div className="inline-alert inline-alert-error" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <Loading message="Fetching hotels..." />
          ) : error && hotels.length === 0 ? (
            <div className="state-card state-card-error" role="alert">
              <h2 className="state-title">Unable to Load Hotels</h2>
              <p className="state-message">{error}</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => reloadHotels(currentPage)}
              >
                Try Again
              </button>
            </div>
          ) : hotels.length === 0 ? (
            <div className="state-card">
              <h2 className="state-title">
                {hasActiveFilters ? "No matching hotels found" : "No hotels yet"}
              </h2>
              <p className="state-message">
                {hasActiveFilters
                  ? "Try adjusting your search keywords or clearing the price range filter."
                  : "Get started by adding your first hotel property to the directory."}
              </p>
              {hasActiveFilters ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleClearAllFilters}
                >
                  Reset All Filters
                </button>
              ) : (
                <Link to="/hotels/new" className="btn btn-primary">
                  + Add Your First Hotel
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="hotels-grid">
                {hotels.map((hotel) => (
                  <HotelCard
                    key={hotel.id}
                    hotel={hotel}
                    onDeleteClick={setHotelToDelete}
                    isDeleting={String(deletingId) === String(hotel.id)}
                  />
                ))}
              </div>

              <Pagination
                currentPage={page || currentPage}
                totalPages={totalPages}
                totalItems={total}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>
      </div>

      <ConfirmDelete
        isOpen={Boolean(hotelToDelete)}
        hotelTitle={hotelToDelete?.title}
        isDeleting={Boolean(deletingId)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setHotelToDelete(null)}
      />
    </>
  );
}

export default HotelList;
