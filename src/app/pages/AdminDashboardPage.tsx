import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppStore, Reservation } from '../store';
import { Navigate } from 'react-router';
import { Plus, Edit2, Trash2, Package, CalendarDays, X, ListTree, ChevronDown, ChevronUp, Download, Check, Save } from 'lucide-react';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';

export function AdminDashboardPage() {
  const { 
    user, products, categories, reservations, 
    addProduct, updateProduct, deleteProduct, 
    addCategory, updateCategory, deleteCategory,
    updateReservationStatus 
  } = useAppStore();
  
  const [activeTab, setActiveTab] = useState<'reservations' | 'products' | 'categories'>('reservations');
  
  // Product state
  const [editingProduct, setEditingProduct] = useState<any>(null);
  
  // Category state
  const [editingCategory, setEditingCategory] = useState<{old: string, new: string} | null>(null);
  const [newCategory, setNewCategory] = useState('');
  
  // Reservation state
  const [expandedReservation, setExpandedReservation] = useState<string | null>(null);

  if (!user || user.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  // Categories
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    if (categories.includes(newCategory.trim())) {
      toast.error('La categoría ya existe');
      return;
    }
    addCategory(newCategory.trim());
    setNewCategory('');
    toast.success('Categoría agregada');
  };

  const handleUpdateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    if (editingCategory.new.trim() === '') return;
    if (editingCategory.new !== editingCategory.old && categories.includes(editingCategory.new.trim())) {
      toast.error('La categoría ya existe');
      return;
    }
    updateCategory(editingCategory.old, editingCategory.new.trim());
    setEditingCategory(null);
    toast.success('Categoría actualizada');
  };

  // Products
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    
    const image = formData.get('image') as string;
    const ref1 = formData.get('ref1') as string;
    const ref2 = formData.get('ref2') as string;
    const ref3 = formData.get('ref3') as string;
    
    if (!image || !ref1 || !ref2 || !ref3) {
      toast.error('Se requieren 4 imágenes (1 principal y 3 de referencia)');
      return;
    }

    const v1 = formData.get('video1') as string;
    const v2 = formData.get('video2') as string;
    const v3 = formData.get('video3') as string;
    const videos = [v1, v2, v3].filter(v => v.trim() !== '');

    const prodData = {
      name: formData.get('name') as string,
      price: parseFloat(formData.get('price') as string),
      category: formData.get('category') as string,
      image,
      referenceImages: [ref1, ref2, ref3],
      videos,
      description: formData.get('description') as string,
      quantity: formData.get('quantity') as string,
    };

    if (editingProduct?.id) {
      updateProduct(editingProduct.id, prodData);
      toast.success('Producto actualizado');
    } else {
      addProduct({ ...prodData, ingredients: [], allergens: { gluten: false, lactose: false, nuts: false } });
      toast.success('Producto agregado');
    }
    setEditingProduct(null);
  };

  // Receipt
  const downloadReceipt = (res: Reservation) => {
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.setTextColor(193, 97, 228); 
    doc.text('LECHE Y MIEL', 105, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(48, 20, 56);
    doc.text('Recibo de Reserva', 105, 30, { align: 'center' });
    
    doc.setDrawColor(227, 183, 243);
    doc.line(20, 35, 190, 35);
    
    doc.setFontSize(12);
    doc.setTextColor(50, 50, 50);
    doc.text(`Reserva N°: ${res.id}`, 20, 45);
    doc.text(`Fecha de Entrega: ${res.date}`, 20, 52);
    doc.text(`Hora: ${res.time}`, 120, 52);
    
    doc.setFontSize(14);
    doc.setTextColor(193, 97, 228);
    doc.text('Datos del Cliente', 20, 65);
    
    doc.setFontSize(12);
    doc.setTextColor(50, 50, 50);
    doc.text(`Nombre: ${res.guestName || 'Usuario registrado'}`, 20, 75);
    doc.text(`Teléfono: ${res.guestPhone || '-'}`, 20, 82);
    doc.text(`Dirección: ${res.address}`, 20, 89);
    doc.text(`Referencia: ${res.reference}`, 20, 96);
    doc.text(`Organización: ${res.organization}`, 20, 103);
    
    doc.setFontSize(14);
    doc.setTextColor(193, 97, 228);
    doc.text('Detalle del Pedido', 20, 116);
    
    doc.setFontSize(12);
    doc.setTextColor(50, 50, 50);
    
    let yPos = 126;
    res.items.forEach((item: any, index: number) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
      doc.text(`${item.cartQuantity}x ${item.name}`, 20, yPos);
      doc.text(`S/. ${(item.price * item.cartQuantity).toFixed(2)}`, 170, yPos, { align: 'right' });
      yPos += 7;
    });
    
    doc.line(20, yPos + 5, 190, yPos + 5);
    
    doc.setFontSize(14);
    doc.setTextColor(48, 20, 56);
    doc.text('TOTAL:', 130, yPos + 15);
    doc.text(`S/. ${res.total.toFixed(2)}`, 170, yPos + 15, { align: 'right' });
    
    doc.save(`reserva-${res.id.substring(0,8)}.pdf`);
    toast.success('Recibo descargado');
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
          <h1 className="text-4xl font-bold text-[#301438]">Dashboard Admin</h1>
          <div className="flex flex-wrap justify-center bg-white rounded-full p-1 shadow-sm border border-[#E6C2F3]/20">
            <button
              onClick={() => setActiveTab('reservations')}
              className={`flex items-center gap-2 px-6 py-2 rounded-full transition-all ${
                activeTab === 'reservations' ? 'bg-[#E6C2F3] text-[#301438] font-bold shadow-sm' : 'text-[#623B6B] hover:bg-gray-50'
              }`}
            >
              <CalendarDays className="h-5 w-5" />
              Reservas
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`flex items-center gap-2 px-6 py-2 rounded-full transition-all ${
                activeTab === 'products' ? 'bg-[#E6C2F3] text-[#301438] font-bold shadow-sm' : 'text-[#623B6B] hover:bg-gray-50'
              }`}
            >
              <Package className="h-5 w-5" />
              Productos
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`flex items-center gap-2 px-6 py-2 rounded-full transition-all ${
                activeTab === 'categories' ? 'bg-[#E6C2F3] text-[#301438] font-bold shadow-sm' : 'text-[#623B6B] hover:bg-gray-50'
              }`}
            >
              <ListTree className="h-5 w-5" />
              Categorías
            </button>
          </div>
        </div>

        {/* RESERVATIONS TAB */}
        {activeTab === 'reservations' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border border-[#E6C2F3]/20">
            <h2 className="text-2xl font-bold text-[#301438] mb-6">Reservas y Pedidos</h2>
            {reservations.length === 0 ? (
              <p className="text-[#623B6B]">No hay reservas aún.</p>
            ) : (
              <div className="space-y-4">
                {reservations.map(res => (
                  <div key={res.id} className="border-2 border-[#E6C2F3]/20 rounded-2xl overflow-hidden bg-white">
                    <div 
                      className="p-4 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => setExpandedReservation(expandedReservation === res.id ? null : res.id)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="bg-[#E6C2F3]/20 text-[#301438] font-bold px-3 py-2 rounded-xl text-sm">
                          {res.id.substring(0,8)}
                        </div>
                        <div>
                          <p className="font-bold text-[#301438]">{res.guestName || 'Usuario Registrado'}</p>
                          <p className="text-sm text-[#623B6B]">{res.date} • {res.items.length} producto(s)</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${res.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {res.status === 'confirmed' ? 'Confirmado' : 'Pendiente'}
                        </span>
                        <p className="font-bold text-[#C161E4] w-24 text-right">S/. {res.total.toFixed(2)}</p>
                        {expandedReservation === res.id ? <ChevronUp className="text-[#623B6B]" /> : <ChevronDown className="text-[#623B6B]" />}
                      </div>
                    </div>

                    <AnimatePresence>
                      {expandedReservation === res.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t-2 border-[#E6C2F3]/20 bg-[#FDFBF7]"
                        >
                          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                              <h4 className="font-bold text-[#301438] mb-4 border-b pb-2 border-gray-200">Información del Cliente y Entrega</h4>
                              <div className="space-y-2 text-sm text-[#623B6B]">
                                <p><strong className="text-[#301438]">Nombre:</strong> {res.guestName || 'N/A'}</p>
                                <p><strong className="text-[#301438]">Teléfono:</strong> {res.guestPhone || 'N/A'}</p>
                                <p><strong className="text-[#301438]">Organización/Lugar:</strong> {res.organization}</p>
                                <p><strong className="text-[#301438]">Dirección:</strong> {res.address}</p>
                                <p><strong className="text-[#301438]">Referencia:</strong> {res.reference}</p>
                                <p><strong className="text-[#301438]">Fecha y Hora:</strong> {res.date} a las {res.time}</p>
                              </div>
                              
                              <div className="mt-6 flex flex-wrap gap-3">
                                {res.status === 'pending' && (
                                  <button
                                    onClick={(e) => { e.stopPropagation(); updateReservationStatus(res.id, 'confirmed'); }}
                                    className="flex items-center gap-2 bg-[#E6C2F3] text-[#301438] px-4 py-2 rounded-xl font-semibold hover:bg-[#C161E4] hover:text-white transition-colors"
                                  >
                                    <Check className="h-4 w-4" /> Confirmar Pedido
                                  </button>
                                )}
                                <button
                                  onClick={(e) => { e.stopPropagation(); downloadReceipt(res); }}
                                  className="flex items-center gap-2 bg-white border-2 border-[#E6C2F3] text-[#301438] px-4 py-2 rounded-xl font-semibold hover:bg-[#E6C2F3] transition-colors"
                                >
                                  <Download className="h-4 w-4" /> Descargar Recibo
                                </button>
                              </div>
                            </div>

                            <div>
                              <h4 className="font-bold text-[#301438] mb-4 border-b pb-2 border-gray-200">Productos Seleccionados</h4>
                              <div className="space-y-3">
                                {res.items.map((item: any, idx: number) => (
                                  <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                                    <div className="flex items-center gap-3">
                                      <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden">
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                      </div>
                                      <div>
                                        <p className="font-semibold text-[#301438] text-sm">{item.name}</p>
                                        <p className="text-xs text-[#623B6B]">Cant: {item.cartQuantity}</p>
                                      </div>
                                    </div>
                                    <p className="font-bold text-[#C161E4]">S/. {(item.price * item.cartQuantity).toFixed(2)}</p>
                                  </div>
                                ))}
                              </div>
                              <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                                <span className="font-bold text-[#301438]">Total a pagar:</span>
                                <span className="font-bold text-xl text-[#C161E4]">S/. {res.total.toFixed(2)}</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border border-[#E6C2F3]/20">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#301438]">Gestión de Productos</h2>
              <button
                onClick={() => setEditingProduct({})}
                className="bg-[#E6C2F3] text-[#301438] px-6 py-2 rounded-full flex items-center gap-2 font-bold hover:bg-[#C161E4] hover:text-white transition-all shadow-md"
              >
                <Plus className="h-5 w-5" /> Agregar Producto
              </button>
            </div>
            
            {categories.length === 0 && (
              <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl mb-6">
                Advertencia: No hay categorías creadas. Debes ir a la pestaña "Categorías" para crear al menos una antes de agregar un producto.
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(product => (
                <div key={product.id} className="border-2 border-gray-100 rounded-2xl p-4 flex flex-col relative hover:border-[#E6C2F3] transition-colors">
                  <div className="w-full h-40 rounded-xl overflow-hidden mb-4 bg-gray-100">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                  <span className="bg-[#E6C2F3]/20 text-[#301438] text-xs font-bold px-2 py-1 rounded-md mb-2 w-max">{product.category}</span>
                  <h3 className="font-bold text-[#301438] mb-1">{product.name}</h3>
                  <p className="text-[#C161E4] font-bold text-lg mb-4">S/. {product.price.toFixed(2)}</p>
                  
                  <div className="flex gap-2 w-full mt-auto">
                    <button
                      onClick={() => setEditingProduct(product)}
                      className="flex-1 bg-gray-100 text-[#623B6B] py-2 rounded-xl flex justify-center items-center gap-1 hover:bg-gray-200 transition-colors"
                    >
                      <Edit2 className="h-4 w-4" /> Editar
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('¿Estás seguro de eliminar este producto?')) deleteProduct(product.id)
                      }}
                      className="flex-1 bg-red-50 text-red-600 py-2 rounded-xl flex justify-center items-center gap-1 hover:bg-red-100 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" /> Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border border-[#E6C2F3]/20 max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-[#301438] mb-6">Gestión de Categorías</h2>
            
            <form onSubmit={handleAddCategory} className="flex gap-4 mb-8">
              <input 
                type="text" 
                value={newCategory} 
                onChange={(e) => setNewCategory(e.target.value)} 
                placeholder="Nombre de la nueva categoría" 
                className="flex-1 border-2 border-gray-200 p-3 rounded-xl focus:border-[#E6C2F3] outline-none transition-colors"
                required
              />
              <button 
                type="submit"
                className="bg-[#E6C2F3] text-[#301438] px-6 py-3 rounded-xl font-bold hover:bg-[#C161E4] hover:text-white transition-all whitespace-nowrap"
              >
                Agregar
              </button>
            </form>

            <div className="space-y-3">
              {categories.map((cat, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 border-2 border-gray-100 rounded-xl hover:border-[#E6C2F3]/50 transition-colors">
                  {editingCategory?.old === cat ? (
                    <form onSubmit={handleUpdateCategory} className="flex-1 flex gap-2 mr-4">
                      <input 
                        type="text" 
                        value={editingCategory.new}
                        onChange={(e) => setEditingCategory({ ...editingCategory, new: e.target.value })}
                        className="flex-1 border-2 border-[#E6C2F3] p-2 rounded-lg outline-none"
                        autoFocus
                      />
                      <button type="submit" className="p-2 bg-[#E6C2F3] text-[#301438] rounded-lg hover:bg-[#C161E4] hover:text-white">
                        <Save className="h-5 w-5" />
                      </button>
                      <button type="button" onClick={() => setEditingCategory(null)} className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200">
                        <X className="h-5 w-5" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <span className="font-medium text-[#301438]">{cat}</span>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setEditingCategory({ old: cat, new: cat })}
                          className="p-2 text-[#623B6B] hover:bg-[#E6C2F3]/20 rounded-lg transition-colors"
                          title="Editar categoría"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => {
                            if (products.some(p => p.category === cat)) {
                              toast.error('No puedes eliminar esta categoría porque hay productos que la usan.');
                              return;
                            }
                            if (confirm('¿Seguro de eliminar esta categoría?')) deleteCategory(cat);
                          }}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Eliminar categoría"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
              {categories.length === 0 && (
                <p className="text-center text-[#623B6B] py-8 border-2 border-dashed border-gray-200 rounded-xl">
                  No hay categorías registradas.
                </p>
              )}
            </div>
          </div>
        )}

        {/* PRODUCT MODAL */}
        {editingProduct && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6 sticky top-0 bg-white pb-4 border-b border-gray-100 z-10">
                <h3 className="text-2xl font-bold text-[#301438]">
                  {editingProduct.id ? 'Editar Producto' : 'Nuevo Producto'}
                </h3>
                <button onClick={() => setEditingProduct(null)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <form onSubmit={handleSaveProduct} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-[#301438] mb-1">Nombre del Producto</label>
                    <input name="name" defaultValue={editingProduct.name} required className="w-full border-2 border-gray-200 p-3 rounded-xl focus:border-[#E6C2F3] outline-none transition-colors" placeholder="Ej. Torta de Miel" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-[#301438] mb-1">Precio (S/.)</label>
                    <input type="number" step="0.01" name="price" defaultValue={editingProduct.price} required className="w-full border-2 border-gray-200 p-3 rounded-xl focus:border-[#E6C2F3] outline-none transition-colors" placeholder="0.00" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-[#301438] mb-1">Categoría</label>
                    <select 
                      name="category" 
                      defaultValue={editingProduct.category || (categories.length > 0 ? categories[0] : '')} 
                      required 
                      className="w-full border-2 border-gray-200 p-3 rounded-xl focus:border-[#E6C2F3] outline-none transition-colors bg-white"
                    >
                      {categories.map((c, i) => (
                        <option key={i} value={c}>{c}</option>
                      ))}
                    </select>
                    {categories.length === 0 && (
                      <p className="text-xs text-red-500 mt-1">Debes crear categorías primero.</p>
                    )}
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-4">
                  <h4 className="font-bold text-[#301438] text-sm flex items-center gap-2">
                    Imágenes Obligatorias (Mínimo 4)
                  </h4>
                  
                  <div>
                    <label className="block text-xs font-semibold text-[#623B6B] mb-1">URL Imagen Principal (1)</label>
                    <input name="image" defaultValue={editingProduct.image} required className="w-full border-2 border-gray-200 p-2.5 rounded-lg focus:border-[#E6C2F3] outline-none text-sm" placeholder="https://..." />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-semibold text-[#623B6B] mb-1">URL Imágenes de Referencia (3)</label>
                    <div className="space-y-2">
                      <input name="ref1" defaultValue={editingProduct.referenceImages?.[0]} required className="w-full border-2 border-gray-200 p-2.5 rounded-lg focus:border-[#E6C2F3] outline-none text-sm" placeholder="URL Ref 1 (Requerida)" />
                      <input name="ref2" defaultValue={editingProduct.referenceImages?.[1]} required className="w-full border-2 border-gray-200 p-2.5 rounded-lg focus:border-[#E6C2F3] outline-none text-sm" placeholder="URL Ref 2 (Requerida)" />
                      <input name="ref3" defaultValue={editingProduct.referenceImages?.[2]} required className="w-full border-2 border-gray-200 p-2.5 rounded-lg focus:border-[#E6C2F3] outline-none text-sm" placeholder="URL Ref 3 (Requerida)" />
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-4">
                  <h4 className="font-bold text-[#301438] text-sm">Videos Opcionales (Hasta 3)</h4>
                  <div className="space-y-2">
                    <input name="video1" defaultValue={editingProduct.videos?.[0] || editingProduct.video || ''} className="w-full border-2 border-gray-200 p-2.5 rounded-lg focus:border-[#E6C2F3] outline-none text-sm" placeholder="URL Video 1" />
                    <input name="video2" defaultValue={editingProduct.videos?.[1] || ''} className="w-full border-2 border-gray-200 p-2.5 rounded-lg focus:border-[#E6C2F3] outline-none text-sm" placeholder="URL Video 2" />
                    <input name="video3" defaultValue={editingProduct.videos?.[2] || ''} className="w-full border-2 border-gray-200 p-2.5 rounded-lg focus:border-[#E6C2F3] outline-none text-sm" placeholder="URL Video 3" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-[#301438] mb-1">Cantidad / Medida</label>
                    <input name="quantity" defaultValue={editingProduct.quantity} required className="w-full border-2 border-gray-200 p-3 rounded-xl focus:border-[#E6C2F3] outline-none transition-colors" placeholder="Ej. 1kg, 12 porciones..." />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-[#301438] mb-1">Descripción</label>
                    <textarea name="description" defaultValue={editingProduct.description} rows={3} className="w-full border-2 border-gray-200 p-3 rounded-xl focus:border-[#E6C2F3] outline-none transition-colors resize-none" placeholder="Describe el producto..."></textarea>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-100">
                  <button type="submit" className="w-full bg-[#E6C2F3] text-[#301438] py-4 rounded-xl font-bold text-lg hover:bg-[#C161E4] hover:text-white transition-all shadow-lg flex justify-center items-center gap-2">
                    <Save className="h-5 w-5" />
                    Guardar Producto
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}