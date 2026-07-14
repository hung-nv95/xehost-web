import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard/Dashboard'
import Bookings from './pages/Bookings/Bookings'
import Finance from './pages/Finance/Finance'
import Customers from './pages/Customers/Customers'

// Import từ cấu trúc thư mục mới
import CarList from './pages/Cars/CarList'
import AddCar from './pages/Cars/AddCar'
import CarDetail from './pages/Cars/CarDetail'
import EditCar from './pages/Cars/EditCar'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          
          {/* Nhóm Route Quản lý Xe */}
          <Route path="cars">
            <Route index element={<CarList />} />
            <Route path="new" element={<AddCar />} />
            <Route path=":id" element={<CarDetail />} />
            <Route path=":id/edit" element={<EditCar />} />
          </Route>

          <Route path="bookings" element={<Bookings />} />
          <Route path="finance" element={<Finance />} />
          <Route path="customers" element={<Customers />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App