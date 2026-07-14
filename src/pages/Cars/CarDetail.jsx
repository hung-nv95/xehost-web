import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../../services/supabaseClient'
import { ArrowLeft, Edit, CalendarCheck, ShieldAlert } from 'lucide-react'

export default function CarDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [car, setCar] = useState(null)

  useEffect(() => {
    const fetchCar = async () => {
      const { data } = await supabase.from('cars').select('*').eq('id', id).single()
      setCar(data)
    }
    fetchCar()
  }, [id])

  if (!car) return <p className="p-4 text-center text-sm text-gray-400">Đang tải chi tiết...</p>

  // Hàm xử lý Bật/Tắt trạng thái bảo dưỡng
const handleMaintenanceToggle = async () => {
  if (!car) return;

  let payload = {};
  
  if (car.status === 'Bảo dưỡng') {
    // Nếu đang bảo dưỡng mà bấm Hoàn thành -> Reset mốc odo cuối về odo hiện tại và đổi status sang Sẵn sàng
    if (window.confirm("Xác nhận xe đã bảo dưỡng xong và sẵn sàng đón khách?")) {
      payload = {
        status: 'Sẵn sàng',
        last_maintenance_odo: car.current_odo // Cập nhật mốc bảo dưỡng mới
      };
    } else return;
  } else {
    // Nếu đang rảnh/đang thuê mà đưa vào bảo dưỡng
    if (window.confirm("Bạn có chắc chắn muốn đưa xe này vào xưởng bảo dưỡng? Khách sẽ không thể đặt chiếc xe này.")) {
      payload = { status: 'Bảo dưỡng' };
    } else return;
  }

  // Gửi lệnh update lên Supabase
  const { data, error } = await supabase
    .from('cars')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (!error) {
    setCar(data); // Cập nhật lại State để giao diện thay đổi ngay lập tức
    alert("Cập nhật trạng thái bảo dưỡng thành công!");
  } else {
    alert("Lỗi: " + error.message);
  }
};


  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      {/* Header điều hướng */}
      <div className="bg-white p-4 flex items-center gap-3 border-b border-gray-100 sticky top-0 z-10">
        <button onClick={() => navigate('/cars')}><ArrowLeft size={22} /></button>
        <h1 className="text-base font-bold text-slate-800">Chi tiết phương tiện</h1>
      </div>

      {/* Slide ảnh xe thật */}
      <div className="p-4">
        {car.images && car.images.length > 0 ? (
          <img src={car.images[0]} className="w-full h-48 object-cover rounded-2xl shadow-xs border border-gray-100" alt="Car" />
        ) : (
          <div className="w-full h-48 bg-slate-200 rounded-2xl flex flex-col items-center justify-center text-gray-400">
            <ShieldAlert size={32} />
            <span className="text-xs mt-1">Chưa cập nhật hình ảnh xe</span>
          </div>
        )}
      </div>

      {/* Thông tin hiển thị */}
      <div className="px-4 space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">{car.brand} {car.name}</h2>
          <div className="flex gap-1.5 mt-1">
            <span className="bg-slate-800 text-white font-mono text-xs px-2 py-0.5 rounded font-semibold uppercase tracking-wider">{car.license_plate}</span>
            <span className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded font-medium">{car.transmission}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 grid grid-cols-2 gap-4 shadow-xs">
          <div><p className="text-xs text-gray-400">Giá thuê thương mại</p><p className="font-extrabold text-blue-600 text-base">{(car.daily_price || 0).toLocaleString()}đ<span className="text-[10px] text-gray-400 font-normal">/ngày</span></p></div>
          <div><p className="text-xs text-gray-400">Hành trình ODO</p><p className="font-bold text-slate-700 text-sm">{(car.current_odo || 0).toLocaleString()} km</p></div>
          <div><p className="text-xs text-gray-400">Năm sản xuất</p><p className="font-bold text-slate-700 text-sm">{car.model_year}</p></div>
          <div><p className="text-xs text-gray-400">Chu kỳ bảo dưỡng</p><p className="font-bold text-slate-700 text-sm">{(car.maintenance_interval_km || 0).toLocaleString()} km</p></div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-2 shadow-xs text-xs text-slate-600">
          <p>📅 <b>Hạn đăng kiểm:</b> {car.inspection_expiry ? new Date(car.inspection_expiry).toLocaleDateString('vi-VN') : 'Chưa thiết lập'}</p>
          <p>🛡️ <b>Hạn bảo hiểm dân sự:</b> {car.insurance_expiry ? new Date(car.insurance_expiry).toLocaleDateString('vi-VN') : 'Chưa thiết lập'}</p>
        </div>

        {/* Khối 2 nút bấm hành động nằm trong luồng hiển thị (Không lo bị che khuất) */}
{/* Hệ thống nút bấm thông minh hành động theo trạng thái */}
<div className="grid grid-cols-2 gap-3 pt-4">
  
  {/* NÚT 1: SỬA XE (Luôn hiển thị để chỉnh sửa thông số) */}
  <button 
    onClick={() => navigate(`/cars/${car.id}/edit`)}
    className="w-full py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold flex items-center justify-center gap-2 shadow-xs active:scale-95 transition"
  >
    <Edit size={16} /> Chỉnh sửa xe
  </button>
  
  {/* NÚT 2: ĐẶT XE HOẶC BẢO DƯỠNG (Thay đổi động theo trạng thái của xe) */}
  {car.status === 'Bảo dưỡng' ? (
    // Nếu xe ĐANG bảo dưỡng -> Hiện nút Hoàn thành bảo dưỡng
    <button 
      onClick={handleMaintenanceToggle}
      className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-md shadow-emerald-100 active:scale-95 transition"
    >
      🛠️ Hoàn thành bảo dưỡng
    </button>
  ) : (
    // Nếu xe bình thường -> Hiện nút Đặt xe (Và nút đưa vào bảo dưỡng phụ trợ nếu bạn muốn)
    <button 
      onClick={() => alert('Chức năng Đặt xe sẽ cấu hình ở module Bookings!')}
      className={`w-full py-3 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-md active:scale-95 transition ${
        car.status === 'Đang thuê' 
          ? 'bg-gray-400 shadow-none cursor-not-allowed' // Khóa nút đặt nếu xe đang bận
          : 'bg-blue-600 shadow-blue-100'
      }`}
      disabled={car.status === 'Đang thuê'}
    >
      <CalendarCheck size={16} /> {car.status === 'Đang thuê' ? 'Xe đang được thuê' : 'Đặt xe ngay'}
    </button>
  )}
</div>

{/* Nút phụ: Cho phép đưa xe vào bảo dưỡng khi xe đang ở trạng thái 'Sẵn sàng' */}
{car.status === 'Sẵn sàng' && (
  <div className="pt-2">
    <button
      onClick={handleMaintenanceToggle}
      className="w-full py-2 bg-orange-50 text-orange-700 border border-orange-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 active:scale-95 transition"
    >
      🔧 Đưa xe vào xưởng bảo dưỡng (Khóa đặt lịch)
    </button>
  </div>
)}
      </div>
    </div>
  )
}