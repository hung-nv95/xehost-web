import { Outlet, Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Car, Calendar, Wallet, Users } from 'lucide-react'

export default function Layout() {
  const location = useLocation()

  // Danh sách 5 tab dưới Bottom Navigation Bar theo đúng PRD của bạn
  const navItems = [
    { path: '/', label: 'Tổng quan', icon: LayoutDashboard },
    { path: '/cars', label: 'Xe', icon: Car },
    { path: '/bookings', label: 'Lịch thuê', icon: Calendar },
    { path: '/finance', label: 'Thu chi', icon: Wallet },
    { path: '/customers', label: 'Khách', icon: Users },
  ]

  return (
    <div className="min-h-screen bg-slate-50 pb-20 flex flex-col max-w-md mx-auto shadow-2xl relative border-x border-gray-200">
      {/* Vùng hiển thị nội dung của từng trang */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      {/* Thanh công cụ phía dưới (Bottom Navigation Bar) */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-200 h-16 flex items-center justify-around z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
                isActive ? 'text-blue-600 font-semibold' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[11px]">{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}