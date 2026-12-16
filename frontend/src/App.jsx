import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import SuccessPopup from "./components/SuccessPopup";
import AddHotel from "./pages/AddHotel";
import EditHotel from "./pages/EditHotel";
import HotelDetails from "./pages/HotelDetails";
import HotelList from "./pages/HotelList";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HotelList />} />
          <Route path="/hotels/new" element={<AddHotel />} />
          <Route path="/hotels/:id" element={<HotelDetails />} />
          <Route path="/hotels/:id/edit" element={<EditHotel />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="app-footer">
        <div className="app-footer-inner">
          <span>Hotel Listing &copy; {new Date().getFullYear()}</span>
          <span>Contact: 9876543210</span>
        </div>
      </footer>
      <SuccessPopup />
    </div>
  );
}

export default App;
