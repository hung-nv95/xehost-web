import { useState } from 'react'
import { supabase } from '../../services/supabaseClient'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ImagePlus, Loader2 } from 'lucide-react'

const MOCK_USER_ID = "8cd5a637-5f3b-4f7f-87fc-7038414fa3c8"

export default function AddCar() {
  const navigate = useNavigate()
  const [uploading, setUploading] = useState(false)
  const [images, setImages] = useState([])
  const [formData, setFormData] = useState({
    brand: '', name: '', license_plate: '', model_year: new Date().getFullYear(), transmission: 'Tự động',
    daily_price: '', current_odo: '', inspection_expiry: '', insurance_expiry: '',
    maintenance_interval_km: '', last_maintenance_odo: '0'
  })

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)

    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const filePath = `${MOCK_USER_ID}/${fileName}`

    const { error: uploadError } = await supabase.storage.from('car_images').upload(filePath, file)
    if (uploadError) {
      alert(uploadError.message)
    } else {
      const { data } = supabase.storage.from('car_images').getPublicUrl(filePath)
      setImages([...images, data.publicUrl])
    }
    setUploading(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      ...formData,
      user_id: MOCK_USER_ID,
      images: images,
      model_year: parseInt(formData.model_year),
      daily_price: parseFloat(formData.daily_price),
      current_odo: parseInt(formData.current_odo),
      maintenance_interval_km: parseInt(formData.maintenance_interval_km) || 5000,
      last_maintenance_odo: parseInt(formData.last_maintenance_odo) || 0,
      status: 'Sẵn sàng'
    }
    if (!payload.inspection_expiry) delete payload.inspection_expiry
    if (!payload.insurance_expiry) delete payload.insurance_expiry

    const { error } = await supabase.from('cars').insert([payload])
    if (!error) navigate('/cars')
    else alert(error.message)
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <div className="bg-white p-4 flex items-center gap-3 border-b border-gray-100">
        <button type="button" onClick={() => navigate('/cars')}><ArrowLeft size={22} /></button>
        <h1 className="text-base font-bold">Thêm xe mới</h1>
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        {/* Ảnh */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-2">
          <span className="text-xs font-bold text-gray-400 uppercase">Hình ảnh thực tế</span>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {images.map((url, i) => (
              <img key={i} src={url} className="w-20 h-20 object-cover rounded-xl border" alt="Car" />
            ))}
            <label className="w-20 h-20 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400 bg-gray-50 cursor-pointer">
              {uploading ? <Loader2 className="animate-spin text-blue-600" /> : <ImagePlus size={20} />}
              <span className="text-[9px] mt-1">Tải ảnh</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} disabled={uploading} />
            </label>
          </div>
        </div>

        {/* Khối Thông tin */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-3">
          <span className="text-xs font-bold text-gray-400 uppercase block">Thông tin chi tiết</span>
          <div className="grid grid-cols-2 gap-2">
            <input type="text" placeholder="Hãng xe" required className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} />
            <input type="text" placeholder="Tên dòng xe" required className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            <input type="number" placeholder="Năm sản xuất" required className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" value={formData.model_year} onChange={e => setFormData({...formData, model_year: e.target.value})} />
            <select className="w-full p-2.5 border border-gray-200 rounded-xl text-sm bg-white" value={formData.transmission} onChange={e => setFormData({...formData, transmission: e.target.value})}>
              <option value="Tự động">Số tự động</option>
              <option value="Số sàn">Số sàn</option>
            </select>
          </div>
          <input type="text" placeholder="Biển số (VD: 51G-12345)" required className="w-full p-2.5 border border-gray-200 rounded-xl text-sm font-mono uppercase" value={formData.license_plate} onChange={e => setFormData({...formData, license_plate: e.target.value})} />
          
          <div className="grid grid-cols-2 gap-2">
            <input type="number" placeholder="Giá thuê/ngày" required className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" value={formData.daily_price} onChange={e => setFormData({...formData, daily_price: e.target.value})} />
            <input type="number" placeholder="Số ODO hiện tại" required className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" value={formData.current_odo} onChange={e => setFormData({...formData, current_odo: e.target.value})} />
          </div>
        </div>

        {/* Khối Bảo dưỡng tự nhập số */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-3">
          <span className="text-xs font-bold text-gray-400 uppercase block">Cấu hình bảo dưỡng</span>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" placeholder="Chu kỳ (Ví dụ: 5000)" required className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" value={formData.maintenance_interval_km} onChange={e => setFormData({...formData, maintenance_interval_km: e.target.value})} />
            <input type="number" placeholder="ODO bảo dưỡng cuối" required className="w-full p-2.5 border border-gray-200 rounded-xl text-sm" value={formData.last_maintenance_odo} onChange={e => setFormData({...formData, last_maintenance_odo: e.target.value})} />
          </div>
        </div>

        {/* Khối Giấy tờ */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-2">
          <span className="text-xs font-bold text-gray-400 uppercase block">Hạn giấy tờ</span>
          <div className="grid grid-cols-2 gap-2">
            <div><label className="text-[10px] text-gray-400">Hạn đăng kiểm</label><input type="date" className="w-full p-2 border border-gray-200 rounded-xl text-xs mt-0.5" value={formData.inspection_expiry} onChange={e => setFormData({...formData, inspection_expiry: e.target.value})} /></div>
            <div><label className="text-[10px] text-gray-400">Hạn bảo hiểm</label><input type="date" className="w-full p-2 border border-gray-200 rounded-xl text-xs mt-0.5" value={formData.insurance_expiry} onChange={e => setFormData({...formData, insurance_expiry: e.target.value})} /></div>
          </div>
        </div>

        <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-md">Tạo xe mới</button>
      </form>
    </div>
  )
}