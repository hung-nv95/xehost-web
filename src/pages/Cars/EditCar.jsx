import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../../services/supabaseClient'
import { ArrowLeft, ImagePlus, Loader2, Trash2 } from 'lucide-react'

const MOCK_USER_ID = "8cd5a637-5f3b-4f7f-87fc-7038414fa3c8"

export default function EditCar() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [images, setImages] = useState([])
  const [formData, setFormData] = useState({
    brand: '', name: '', license_plate: '', model_year: 2020, transmission: 'Tự động',
    daily_price: '', current_odo: '', inspection_expiry: '', insurance_expiry: '',
    maintenance_interval_km: '', last_maintenance_odo: '0'
  })

  useEffect(() => {
    const fetchCar = async () => {
      const { data } = await supabase.from('cars').select('*').eq('id', id).single()
      if (data) {
        setFormData({
          brand: data.brand || '', name: data.name || '', license_plate: data.license_plate || '',
          model_year: data.model_year || 2020, transmission: data.transmission || 'Tự động',
          daily_price: data.daily_price || '', current_odo: data.current_odo || '',
          inspection_expiry: data.inspection_expiry ? data.inspection_expiry.substring(0, 10) : '',
          insurance_expiry: data.insurance_expiry ? data.insurance_expiry.substring(0, 10) : '',
          maintenance_interval_km: data.maintenance_interval_km || '',
          last_maintenance_odo: data.last_maintenance_odo || '0'
        })
        setImages(data.images || [])
      }
      setLoading(false)
    }
    fetchCar()
  }, [id])

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)

    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const filePath = `${MOCK_USER_ID}/${fileName}`

    const { error: uploadError } = await supabase.storage.from('car_images').upload(filePath, file)
    if (!uploadError) {
      const { data } = supabase.storage.from('car_images').getPublicUrl(filePath)
      setImages([...images, data.publicUrl])
    }
    setUploading(false)
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    const payload = {
      ...formData,
      images: images,
      model_year: parseInt(formData.model_year),
      daily_price: parseFloat(formData.daily_price),
      current_odo: parseInt(formData.current_odo),
      maintenance_interval_km: parseInt(formData.maintenance_interval_km),
      last_maintenance_odo: parseInt(formData.last_maintenance_odo)
    }
    payload.inspection_expiry = payload.inspection_expiry || null
    payload.insurance_expiry = payload.insurance_expiry || null

    const { error } = await supabase.from('cars').update(payload).eq('id', id)
    if (!error) navigate(`/cars/${id}`)
    else alert(error.message)
  }

  if (loading) return <p className="text-center py-10 text-sm text-gray-400">Đang đồng bộ dữ liệu...</p>

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <div className="bg-white p-4 flex items-center gap-3 border-b border-gray-100">
        <button type="button" onClick={() => navigate(-1)}><ArrowLeft size={22} /></button>
        <h1 className="text-base font-bold">Chỉnh sửa thông tin</h1>
      </div>

      <form onSubmit={handleUpdate} className="p-4 space-y-4">
        {/* Ảnh */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-2">
          <span className="text-xs font-bold text-gray-400 uppercase">Hình ảnh ({images.length})</span>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {images.map((url, i) => (
              <div key={i} className="relative w-20 h-20 shrink-0">
                <img src={url} className="w-20 h-20 object-cover rounded-xl border" alt="Car" />
                <button type="button" onClick={() => setImages(images.filter((_, idx) => idx !== i))} className="absolute top-0.5 right-0.5 p-1 bg-red-600 text-white rounded-full"><Trash2 size={10} /></button>
              </div>
            ))}
            <label className="w-20 h-20 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400 bg-gray-50 cursor-pointer">
              {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus size={20} />}
              <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} disabled={uploading} />
            </label>
          </div>
        </div>

        {/* Khối nhập thông tin tương tự như AddCar nhưng dùng hàm Update */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-3">
          <span className="text-xs font-bold text-gray-400 uppercase block">1. Thông tin xe</span>
          <div className="grid grid-cols-2 gap-2">
            <input type="text" required className="w-full p-2.5 border rounded-xl text-sm" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} />
            <input type="text" required className="w-full p-2.5 border rounded-xl text-sm" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <input type="text" required className="w-full p-2.5 border rounded-xl text-sm font-mono uppercase" value={formData.license_plate} onChange={e => setFormData({...formData, license_plate: e.target.value})} />
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-3">
          <span className="text-xs font-bold text-gray-400 uppercase block">2. Chi phí & Vận hành</span>
          <div className="grid grid-cols-2 gap-2">
            <div><label className="text-[10px] text-gray-400">Giá thuê/ngày</label><input type="number" required className="w-full p-2.5 border rounded-xl text-sm mt-0.5" value={formData.daily_price} onChange={e => setFormData({...formData, daily_price: e.target.value})} /></div>
            <div><label className="text-[10px] text-gray-400">Số ODO hiện tại</label><input type="number" required className="w-full p-2.5 border rounded-xl text-sm mt-0.5" value={formData.current_odo} onChange={e => setFormData({...formData, current_odo: e.target.value})} /></div>
            <div><label className="text-[10px] text-gray-400">Chu kỳ bảo dưỡng (km)</label><input type="number" required className="w-full p-2.5 border rounded-xl text-sm mt-0.5" value={formData.maintenance_interval_km} onChange={e => setFormData({...formData, maintenance_interval_km: e.target.value})} /></div>
            <div><label className="text-[10px] text-gray-400">ODO bảo dưỡng cuối</label><input type="number" required className="w-full p-2.5 border rounded-xl text-sm mt-0.5" value={formData.last_maintenance_odo} onChange={e => setFormData({...formData, last_maintenance_odo: e.target.value})} /></div>
          </div>
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-xl font-medium text-sm">Hủy</button>
          <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-md">Lưu cập nhật</button>
        </div>
      </form>
    </div>
  )
}