// Sidebar menu for Buyer (Pembeli)
const buyerMenu = [
  { label: 'Beranda', icon: 'pi pi-home', to: '/' },
  { label: 'Pesanan Saya', icon: 'pi pi-shopping-bag', to: '/buyer/orders' },
  { label: 'Riwayat', icon: 'pi pi-history', to: '/buyer/orders?filter=completed' },
  { label: 'Profil', icon: 'pi pi-user', to: '/buyer/profile' },
];

export default buyerMenu;
