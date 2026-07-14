import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabaseClient'
import { Plus, Search, Users, Settings, Car } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

const MOCK_USER_ID = "8cd5a637-5f3b-4f7f-87fc-7038414fa3c8" // Điền mã UUID của bạn

export default function CarList() {
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)
  
  // State cho Search và Filter
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Tất cả')
  
  const navigate = useNavigate()

  useEffect(() => {
    const fetchCars = async () => {
      const { data } = await supabase
        .from('cars')
        .select('*')
        .eq('user_id', MOCK_USER_ID)
        .order('created_at', { ascending: false })
      setCars(data || [])
      setLoading(false)
    }
    fetchCars()
  }, [])

  // 1. Logic lọc danh sách xe
  const filteredCars = cars.filter(car => {
    // Lọc theo từ khóa (Tên xe, Hãng xe, Biển số)
    const matchesSearch = 
      (car.name?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (car.brand?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (car.license_plate?.toLowerCase() || "").includes(searchQuery.toLowerCase());
    
    // Lọc theo trạng thái tag
    const matchesStatus = statusFilter === 'Tất cả' || (car.status || 'Sẵn sàng') === statusFilter;

    return matchesSearch && matchesStatus;
  })

  // 2. Hàm hỗ trợ lấy màu sắc cho Tag trạng thái
  const getStatusStyles = (status) => {
    switch (status) {
      case 'Đang thuê': return { bg: 'bg-blue-50', text: 'text-blue-600', dot: 'bg-blue-500' }
      case 'Sẵn sàng': return { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500' }
      case 'Bảo dưỡng': return { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-600' }
      default: return { bg: 'bg-gray-50', text: 'text-gray-600', dot: 'bg-gray-500' }
    }
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-24 font-sans">
      
      {/* Header section (Cố định phía trên nếu muốn, ở đây để trôi theo cuộn) */}
      <div className="px-5 pt-6 pb-4 space-y-5 bg-slate-50">
        
        {/* Tiêu đề & Nút thêm */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800">Quản lý xe</h1>
            <p className="text-gray-500 text-sm mt-0.5">{cars.length} xe trong danh sách</p>
          </div>
          <button 
            onClick={() => navigate('/cars/new')} 
            className="w-11 h-11 bg-[#0056D2] text-white rounded-full flex items-center justify-center shadow-lg active:scale-95 transition"
          >
            <Plus size={24} strokeWidth={2.5} />
          </button>
        </div>

        {/* Thanh tìm kiếm */}
        <div className="bg-white border border-gray-200 rounded-full px-4 flex items-center gap-2.5 text-gray-400 py-3 shadow-sm">
          <Search size={18} />
          <input 
            type="text" 
            placeholder="Tìm theo tên xe hoặc biển số" 
            className="w-full bg-transparent text-[15px] text-slate-700 focus:outline-none placeholder:text-gray-400"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Cụm Filter Chips */}
        <div className="flex gap-2.5 overflow-x-auto scrollbar-hide pb-1">
          {['Tất cả', 'Sẵn sàng', 'Đang thuê', 'Bảo dưỡng'].map(tab => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-[13px] font-semibold transition-all duration-200 ${
                statusFilter === tab
                  ? 'bg-[#0056D2] text-white shadow-md'
                  : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Danh sách thẻ Xe */}
      <div className="px-5 space-y-4">
        {loading ? (
          <p className="text-center text-sm text-gray-400 py-10">Đang tải dữ liệu...</p>
        ) : filteredCars.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-3xl border border-gray-100">
            <p className="text-gray-400 text-sm">Không tìm thấy xe nào phù hợp.</p>
          </div>
        ) : (
          filteredCars.map((car) => {
            const status = car.status || 'Sẵn sàng'; // Mặc định là Sẵn sàng nếu chưa có dữ liệu
            const styles = getStatusStyles(status);

            return (
              <Link 
                to={`/cars/${car.id}`} 
                key={car.id} 
                className="block bg-white rounded-[1.5rem] border border-gray-100 p-3 shadow-sm active:scale-[0.98] transition-transform"
              >
                <div className="flex gap-4">
                  {/* Cột trái: Ảnh xe */}
                  <div className="w-28 h-[100px] bg-gray-50 rounded-2xl overflow-hidden shrink-0 border border-gray-50 flex items-center justify-center">
                    {car.images && car.images.length > 0 ? (
                      <img src={car.images[0]} alt={car.name} className="w-full h-full object-cover" />
                    ) : (
                      <Car size={32} className="text-gray-300" />
                    )}
                  </div>
                  
                  {/* Cột phải: Chi tiết */}
                  <div className="flex-1 flex flex-col justify-between py-0.5">
                    
                    {/* Hàng 1: Tên & Badge Trạng thái */}
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-slate-800 text-[15px] leading-tight pr-2">
                        {car.brand} {car.name}
                      </h3>
                      <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide shrink-0 ${styles.bg} ${styles.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`}></span>
                        {status}
                      </span>
                    </div>

                    {/* Hàng 2: Biển số */}
                    <div className="mt-1">
                      <span className="inline-flex items-center border border-gray-200 bg-gray-50 text-slate-700 font-mono text-[11px] px-2 py-0.5 rounded-md font-semibold tracking-wider">
                        {car.license_plate}
                      </span>
                    </div>

                    {/* Hàng 3: Cấu hình & Giá */}
                    <div className="flex justify-between items-end mt-2">
                      <div className="flex items-center gap-3 text-[11px] text-gray-500 font-medium">
                        <div className="flex items-center gap-1.5">
                          <Users size={14} className="text-gray-400" /> 
                          {/* Tạm thời mặc định 5 chỗ nếu database của bạn chưa có trường số chỗ */}
                          5 
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Settings size={14} className="text-gray-400" /> 
                          {car.transmission}
                        </div>
                      </div>
                      
                      <div className="text-[#0056D2] font-extrabold text-[15px]">
                        {(car.daily_price || 0).toLocaleString('vi-VN')}đ
                      </div>
                    </div>

                  </div>
                </div>
              </Link>
            )
          })
        )}
      </div>

    </div>
  )
}