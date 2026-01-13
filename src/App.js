import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, PieChart, Pie 
} from 'recharts';
import { 
  LayoutDashboard, TrendingUp, Users, Calendar, PlusCircle, Trophy, Target, 
  ShoppingBag, DollarSign, ChevronLeft, ChevronRight, Save, Trash2, LogOut, 
  Lock, Store, Settings, AlertCircle, Eye, EyeOff, UserCog, Key
} from 'lucide-react';

// --- FIREBASE IMPORTS ---
import { initializeApp } from 'firebase/app';
import { 
  getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, collection, addDoc, query, where, onSnapshot, deleteDoc, 
  doc, orderBy, setDoc, serverTimestamp, updateDoc, writeBatch 
} from 'firebase/firestore';

// --- FIREBASE CONFIGURATION ---
const firebaseConfig = {
  apiKey: "AIzaSyDoCmgaZpPV1d5EBdPTqBwoSuW5c9kyf6E",
  authDomain: "portal-lilaliz.firebaseapp.com",
  projectId: "portal-lilaliz",
  storageBucket: "portal-lilaliz.firebasestorage.app",
  messagingSenderId: "671375368772",
  appId: "1:671375368772:web:65c1426b3489c8abde5211"
};

// --- INICIALIZAÇÃO CORRIGIDA ---
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Definindo um ID padrão para a aplicação no Firestore para evitar erro de variável indefinida
const appId = "default_app_instance"; 

// --- CONFIGURAÇÃO PADRÃO (SEED) ---
const DEFAULT_STORES_SEED = {
  'juazeiro': { 
    id: 'juazeiro', 
    name: 'Loja Juazeiro', 
    staff: ['Yasmin', 'Sandra'],
    password: '123' 
  },
  'centro_fashion': { 
    id: 'centro_fashion', 
    name: 'Centro Fashion', 
    staff: ['Sonia', 'Rosenir', 'Dezire', 'Beatriz'],
    password: '123'
  },
  'maraponga': { 
    id: 'maraponga', 
    name: 'Loja Maraponga', 
    staff: ['Aline', 'Raquel', 'Monalisa', 'Mara Valéria'],
    password: '123'
  },
  'metro': { 
    id: 'metro', 
    name: 'Loja Metrô', 
    staff: ['Fernanda', 'Marilene'],
    password: '123'
  },
  'ceara': { 
    id: 'ceara', 
    name: 'Loja Ceará', 
    staff: ['Denise', 'Karina', 'Keuli', 'Regina'],
    password: '123'
  },
  'admin': {
    id: 'admin',
    name: 'Administrador Geral',
    staff: [],
    password: 'admin'
  }
};

// --- COMPONENTES UI ---

const Card = ({ title, value, subtitle, icon: Icon, color = "blue" }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-start justify-between hover:shadow-md transition-shadow">
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      {subtitle && <p className={`text-xs mt-2 font-medium ${subtitle.includes('+') ? 'text-green-600' : 'text-slate-400'}`}>{subtitle}</p>}
    </div>
    <div className={`p-3 rounded-lg bg-${color}-50 text-${color}-600`}>
      <Icon size={24} />
    </div>
  </div>
);

// --- LOGIN SCREEN ---
const LoginScreen = ({ stores, onLogin, loadingData }) => {
  const [storeId, setStoreId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    
    if (!storeId) {
      setError('Por favor, selecione uma loja.');
      return;
    }

    const store = stores.find(s => s.id === storeId);
    const cleanPass = password.trim();

    if (!store) {
      setError('Erro ao identificar loja. Tente recarregar.');
      return;
    }

    if (cleanPass === store.password) {
      onLogin(store);
    } else {
      setError(`Senha incorreta.`);
    }
  };

  if (loadingData) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-slate-500 font-medium">Carregando sistema...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Store className="text-white w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Portal Lilaliz</h1>
          <p className="text-slate-500">Faça login para acessar sua loja</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Selecione a Loja</label>
            <select 
              value={storeId} 
              onChange={(e) => { setStoreId(e.target.value); setError(''); }}
              className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              required
            >
              <option value="">Selecione...</option>
              {stores.map(store => (
                <option key={store.id} value={store.id}>{store.name}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Senha de Acesso</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                className="w-full p-3 pr-10 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Digite a senha..."
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-100">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <button 
            type="submit" 
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors"
          >
            Entrar no Sistema
          </button>
        </form>
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Data States
  const [salesData, setSalesData] = useState([]);
  const [metasData, setMetasData] = useState({});
  const [storesData, setStoresData] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Autenticação Firebase
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof window.__initial_auth_token !== 'undefined' && window.__initial_auth_token) {
          await signInWithCustomToken(auth, window.__initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Erro na autenticação:", error);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setFirebaseUser);
    return () => unsubscribe();
  }, []);

  // Inicialização de Dados e Busca
  useEffect(() => {
    if (!firebaseUser) return;
    
    // 1. Monitorar Lojas
    const storesRef = collection(db, 'artifacts', appId, 'public', 'data', 'stores');
    const unsubscribeStores = onSnapshot(query(storesRef, orderBy('name')), async (snapshot) => {
      if (snapshot.empty) {
        console.log("Inicializando banco de dados de lojas...");
        const batch = writeBatch(db);
        Object.values(DEFAULT_STORES_SEED).forEach(store => {
          const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'stores', store.id);
          batch.set(docRef, store);
        });
        await batch.commit();
      } else {
        const stores = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setStoresData(stores);
        
        if (currentUser) {
          const updatedUser = stores.find(s => s.id === currentUser.id);
          if (updatedUser) setCurrentUser(updatedUser);
        }
      }
    });

    // 2. Monitorar Vendas
    const salesRef = collection(db, 'artifacts', appId, 'public', 'data', 'sales');
    const qSales = query(salesRef, orderBy('date', 'desc')); 
    const unsubscribeSales = onSnapshot(qSales, (snapshot) => {
      let sales = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSalesData(sales);
      setLoading(false);
    });

    // 3. Monitorar Metas
    const metasRef = collection(db, 'artifacts', appId, 'public', 'data', 'metas');
    const unsubscribeMetas = onSnapshot(metasRef, (snapshot) => {
      const metas = {};
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        metas[`${data.storeId}_${data.salesperson}_${data.month}_${data.year}`] = data.value;
      });
      setMetasData(metas);
    });

    return () => { unsubscribeStores(); unsubscribeSales(); unsubscribeMetas(); };
  }, [firebaseUser]);

  // --- LOGICA DE NEGÓCIO ---

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const filteredSales = useMemo(() => {
    let data = salesData;
    if (currentUser && currentUser.id !== 'admin') {
      data = data.filter(s => s.storeId === currentUser.id);
    }
    return data;
  }, [salesData, currentUser]);

  const currentMonthData = useMemo(() => {
    return filteredSales.filter(sale => {
      const saleDate = new Date(sale.date + 'T12:00:00');
      return saleDate.getMonth() === currentMonth && saleDate.getFullYear() === currentYear;
    });
  }, [filteredSales, currentMonth, currentYear]);

  const getMetaForPerson = (storeId, salesperson) => {
    return Number(metasData[`${storeId}_${salesperson}_${currentMonth}_${currentYear}`] || 0);
  };

  const salesByPerson = useMemo(() => {
    if (!currentUser || storesData.length === 0) return [];

    let staffToAnalyze = [];
    if (currentUser.id === 'admin') {
      storesData.forEach(store => {
        if(store.id !== 'admin' && store.staff) {
           store.staff.forEach(s => staffToAnalyze.push({ name: s, storeId: store.id }));
        }
      });
    } else {
      if (currentUser.staff) {
        staffToAnalyze = currentUser.staff.map(s => ({ name: s, storeId: currentUser.id }));
      }
    }

    const grouped = {};
    staffToAnalyze.forEach(p => {
      grouped[p.name] = { 
        name: p.name, 
        storeId: p.storeId,
        total: 0, 
        meta: getMetaForPerson(p.storeId, p.name) 
      };
    });

    currentMonthData.forEach(sale => {
      if (grouped[sale.salesperson]) {
        grouped[sale.salesperson].total += Number(sale.value);
      }
    });

    const today = new Date();
    const isCurrentMonth = today.getMonth() === currentMonth && today.getFullYear() === currentYear;
    let weeksRemaining = 0;
    
    if (isCurrentMonth) {
      const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
      const daysLeft = daysInMonth - today.getDate();
      weeksRemaining = Math.max(1, Math.ceil(daysLeft / 7)); 
    } else if (today > new Date(currentYear, currentMonth + 1, 0)) {
      weeksRemaining = 0; 
    } else {
      weeksRemaining = 4;
    }

    return Object.values(grouped).map(p => {
      const remaining = Math.max(0, p.meta - p.total);
      const weeklyTarget = weeksRemaining > 0 ? remaining / weeksRemaining : remaining;
      return { ...p, remaining, weeklyTarget, weeksRemaining };
    }).sort((a, b) => b.total - a.total);

  }, [currentMonthData, currentUser, metasData, currentMonth, currentYear, storesData]);

  const totalSalesMonth = salesByPerson.reduce((acc, curr) => acc + curr.total, 0);
  const totalMetaMonth = salesByPerson.reduce((acc, curr) => acc + curr.meta, 0);

  // --- ACTIONS ---

  const handleUpdatePassword = async (storeId, newPassword) => {
    try {
      if (!newPassword.trim()) return alert('A senha não pode ser vazia');
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'stores', storeId), {
        password: newPassword.trim()
      });
      alert('Senha atualizada com sucesso!');
    } catch (e) {
      console.error(e);
      alert('Erro ao atualizar senha.');
    }
  };

  const handleAddSale = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    
    const formData = new FormData(e.target);
    const storeId = currentUser.id === 'admin' ? formData.get('storeId') : currentUser.id;

    const newSale = {
      date: formData.get('date'),
      storeId: storeId,
      salesperson: formData.get('salesperson'),
      type: formData.get('type'),
      value: parseFloat(formData.get('value')),
      clientName: formData.get('clientName'),
      clientPhone: formData.get('clientPhone'),
      clientDoc: formData.get('clientDoc'),
      pieces: parseInt(formData.get('pieces')) || 1,
      createdAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'sales'), newSale);
      e.target.reset();
      alert('Venda registrada com sucesso!');
    } catch (error) {
      console.error("Erro ao salvar:", error);
      alert('Erro ao salvar venda.');
    }
  };

  const handleSaveMeta = async (storeId, salesperson, value) => {
    try {
        const metaObj = {
            storeId,
            salesperson,
            month: currentMonth,
            year: currentYear,
            value: Number(value),
            updatedAt: serverTimestamp()
        };
        const customId = `${storeId}_${salesperson}_${currentMonth}_${currentYear}`;
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'metas', customId), metaObj);
    } catch (e) {
        console.error(e);
        alert('Erro ao salvar meta');
    }
  };

  const handleDeleteSale = async (id) => {
    if (!window.confirm('Excluir venda?')) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'sales', id));
  };

  // --- VIEWS ---

  if (!currentUser) {
    return <LoginScreen stores={storesData} onLogin={setCurrentUser} loadingData={storesData.length === 0} />;
  }

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card 
          title="Faturamento Mês" 
          value={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalSalesMonth)} 
          subtitle={`${currentMonthData.length} vendas`}
          icon={DollarSign} 
          color="green"
        />
        <Card 
          title="Meta da Loja" 
          value={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalMetaMonth)}
          subtitle={totalMetaMonth > 0 ? `${((totalSalesMonth/totalMetaMonth)*100).toFixed(1)}% atingido` : 'Sem meta'}
          icon={Target} 
          color="blue"
        />
        <Card 
          title="Ticket Médio" 
          value={currentMonthData.length > 0 ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalSalesMonth / currentMonthData.length) : 'R$ 0,00'} 
          subtitle="Por venda"
          icon={TrendingUp} 
          color="purple"
        />
        <Card 
          title="Projeção" 
          value={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalSalesMonth * 1.2)} 
          subtitle="Baseado no ritmo atual"
          icon={Trophy} 
          color="yellow"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            Performance por Vendedora (Meta Dinâmica)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3">Vendedora</th>
                  <th className="p-3 text-right">Realizado</th>
                  <th className="p-3 text-right">Meta Mês</th>
                  <th className="p-3 text-center">%</th>
                  <th className="p-3 text-right text-orange-600">Falta</th>
                  <th className="p-3 text-right text-blue-600">Meta Semanal (Diluída)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {salesByPerson.map((person) => (
                  <tr key={`${person.storeId}-${person.name}`} className="hover:bg-slate-50">
                    <td className="p-3 font-medium">
                        {person.name}
                        {currentUser.id === 'admin' && <span className="block text-xs text-slate-400">{storesData.find(s => s.id === person.storeId)?.name}</span>}
                    </td>
                    <td className="p-3 text-right font-bold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(person.total)}</td>
                    <td className="p-3 text-right text-slate-500">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(person.meta)}</td>
                    <td className="p-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${person.total >= person.meta && person.meta > 0 ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                            {person.meta > 0 ? ((person.total / person.meta) * 100).toFixed(0) : 0}%
                        </span>
                    </td>
                    <td className="p-3 text-right text-orange-500 font-medium">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(person.remaining)}</td>
                    <td className="p-3 text-right text-blue-600 font-bold bg-blue-50 rounded-lg">
                        {person.weeksRemaining > 0 ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(person.weeklyTarget) : '-'}
                        <div className="text-[10px] font-normal text-slate-400">para {person.weeksRemaining} semanas</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Resumo da Loja</h3>
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={salesByPerson}
                   dataKey="total"
                   nameKey="name"
                   cx="50%"
                   cy="50%"
                   outerRadius={80}
                   fill="#8884d8"
                   label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                 >
                   {salesByPerson.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'][index % 5]} />
                   ))}
                 </Pie>
                 <Tooltip formatter={(val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)} />
               </PieChart>
             </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSalesEntry = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-fit">
        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-blue-600" />
          Registrar Venda
        </h3>
        <form onSubmit={handleAddSale} className="space-y-4">
          {currentUser.id === 'admin' && (
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Loja</label>
                <select name="storeId" className="w-full p-2 border rounded-lg">
                    {storesData.filter(s => s.id !== 'admin').map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                </select>
             </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Data</label>
                <input type="date" name="date" required defaultValue={new Date().toISOString().split('T')[0]} className="w-full p-2 border rounded-lg" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Vendedora</label>
                <select name="salesperson" required className="w-full p-2 border rounded-lg">
                <option value="">Selecione...</option>
                {currentUser.id !== 'admin' ? 
                    (currentUser.staff || []).map(v => <option key={v} value={v}>{v}</option>) :
                    storesData.filter(s => s.id !== 'admin').map(s => (
                        <optgroup key={s.id} label={s.name}>
                            {(s.staff || []).map(st => <option key={st} value={st}>{st}</option>)}
                        </optgroup>
                    ))
                }
                </select>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg space-y-3 border border-slate-200">
             <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Dados do Cliente (Obrigatório)</div>
             <div>
                <input type="text" name="clientName" required placeholder="Nome Completo" className="w-full p-2 border rounded-lg text-sm" />
             </div>
             <div className="grid grid-cols-2 gap-3">
                <input type="tel" name="clientPhone" required placeholder="Telefone" className="w-full p-2 border rounded-lg text-sm" />
                <input type="text" name="clientDoc" required placeholder="CPF/CNPJ" className="w-full p-2 border rounded-lg text-sm" />
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Valor (R$)</label>
                <input type="number" name="value" step="0.01" required className="w-full p-2 border rounded-lg" />
             </div>
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
                <select name="type" className="w-full p-2 border rounded-lg">
                    <option value="Varejo">Varejo</option>
                    <option value="Atacado">Atacado</option>
                </select>
             </div>
          </div>

          <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 flex justify-center gap-2">
            <Save className="w-4 h-4" /> Salvar Venda
          </button>
        </form>
      </div>

      <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 flex flex-col h-[600px]">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800">Últimas Vendas</h3>
        </div>
        <div className="overflow-y-auto flex-1 p-0">
            <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-slate-50">
                    <tr>
                        <th className="p-3">Data</th>
                        <th className="p-3">Cliente</th>
                        <th className="p-3">Vendedora</th>
                        <th className="p-3 text-right">Valor</th>
                        <th className="p-3 text-center">Ações</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {currentMonthData.map(sale => (
                        <tr key={sale.id} className="hover:bg-slate-50">
                            <td className="p-3 text-slate-500">{new Date(sale.date).toLocaleDateString('pt-BR')}</td>
                            <td className="p-3">
                                <div className="font-medium text-slate-800">{sale.clientName}</div>
                                <div className="text-xs text-slate-400">{sale.clientDoc}</div>
                            </td>
                            <td className="p-3">{sale.salesperson}</td>
                            <td className="p-3 text-right font-medium text-blue-600">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(sale.value)}
                            </td>
                            <td className="p-3 text-center">
                                <button onClick={() => handleDeleteSale(sale.id)} className="text-red-400 hover:text-red-600">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );

  const renderMetas = () => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Settings className="w-5 h-5 text-slate-600" />
            Configuração de Metas ({currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })})
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {storesData.filter(s => s.id !== 'admin').map(store => (
                <div key={store.id} className="border border-slate-200 rounded-lg p-4">
                    <h4 className="font-bold text-blue-800 mb-4 border-b pb-2">{store.name}</h4>
                    <div className="space-y-3">
                        {(store.staff || []).map(person => (
                            <div key={person} className="flex items-center justify-between">
                                <span className="text-sm font-medium text-slate-700">{person}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-slate-400">R$</span>
                                    <input 
                                        type="number" 
                                        defaultValue={metasData[`${store.id}_${person}_${currentMonth}_${currentYear}`] || 0}
                                        onBlur={(e) => handleSaveMeta(store.id, person, e.target.value)}
                                        className="w-32 p-1 border rounded text-right text-sm"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    </div>
  );

  const renderSettings = () => {
    if (currentUser.id === 'admin') {
      return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <UserCog className="w-5 h-5 text-slate-600" />
            Gestão de Lojas (Admin)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3">Loja</th>
                  <th className="p-3">Vendedoras Atuais</th>
                  <th className="p-3">Nova Senha</th>
                  <th className="p-3 text-center">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {storesData.filter(s => s.id !== 'admin').map(store => (
                  <tr key={store.id} className="hover:bg-slate-50">
                    <td className="p-3 font-medium">{store.name}</td>
                    <td className="p-3 text-slate-500 text-xs">{(store.staff || []).join(', ')}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <Key size={14} className="text-slate-400" />
                        <input 
                          type="text" 
                          placeholder="Digite nova senha" 
                          className="border rounded p-1 text-sm w-32"
                          id={`pass-${store.id}`}
                        />
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <button 
                        onClick={() => {
                          const input = document.getElementById(`pass-${store.id}`);
                          if(input) handleUpdatePassword(store.id, input.value);
                          if(input) input.value = '';
                        }}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-blue-700"
                      >
                        Salvar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Settings className="w-5 h-5 text-slate-600" />
          Configurações da Loja
        </h3>
        
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm font-medium text-blue-900">Loja Conectada:</p>
            <p className="text-lg font-bold text-blue-700">{currentUser.name}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Alterar Senha de Acesso</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                id="my-new-pass"
                placeholder="Nova senha" 
                className="flex-1 p-2 border rounded-lg"
              />
              <button 
                onClick={() => {
                   const input = document.getElementById('my-new-pass');
                   if(input) handleUpdatePassword(currentUser.id, input.value);
                   if(input) input.value = '';
                }}
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700"
              >
                Atualizar
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-2">Use uma senha segura que apenas sua equipe conheça.</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <nav className="w-full lg:w-64 bg-slate-900 text-white flex flex-col flex-shrink-0">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
           <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold">PL</div>
           <div className="overflow-hidden">
             <div className="font-bold truncate">{currentUser.name}</div>
             <div className="text-xs text-slate-400">Portal Lilaliz</div>
           </div>
        </div>
        
        <div className="flex-1 p-4 space-y-2">
            <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3 p-3 rounded-lg ${activeTab === 'dashboard' ? 'bg-blue-600' : 'hover:bg-slate-800 text-slate-400'}`}>
                <LayoutDashboard className="w-5 h-5" /> Dashboard
            </button>
            <button onClick={() => setActiveTab('sales')} className={`w-full flex items-center gap-3 p-3 rounded-lg ${activeTab === 'sales' ? 'bg-blue-600' : 'hover:bg-slate-800 text-slate-400'}`}>
                <ShoppingBag className="w-5 h-5" /> Vendas
            </button>
            {currentUser.id === 'admin' && (
                <button onClick={() => setActiveTab('metas')} className={`w-full flex items-center gap-3 p-3 rounded-lg ${activeTab === 'metas' ? 'bg-blue-600' : 'hover:bg-slate-800 text-slate-400'}`}>
                    <Target className="w-5 h-5" /> Configurar Metas
                </button>
            )}
            <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center gap-3 p-3 rounded-lg ${activeTab === 'settings' ? 'bg-blue-600' : 'hover:bg-slate-800 text-slate-400'}`}>
                <Settings className="w-5 h-5" /> Configurações
            </button>
        </div>

        <div className="p-4 border-t border-slate-800">
            <button onClick={() => setCurrentUser(null)} className="w-full flex items-center gap-2 p-3 text-red-400 hover:bg-slate-800 rounded-lg transition-colors">
                <LogOut className="w-5 h-5" /> Sair
            </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
         <header className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold text-slate-800">
                {activeTab === 'dashboard' ? 'Visão Geral' : 
                 activeTab === 'sales' ? 'Lançamento de Vendas' : 
                 activeTab === 'metas' ? 'Administração de Metas' : 'Configurações'}
            </h1>
            <div className="flex items-center bg-white rounded-lg shadow-sm border p-1">
                <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth()-1)))} className="p-2 hover:bg-slate-100"><ChevronLeft className="w-4 h-4" /></button>
                <span className="px-4 text-sm font-semibold capitalize min-w-[140px] text-center">{currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</span>
                <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth()+1)))} className="p-2 hover:bg-slate-100"><ChevronRight className="w-4 h-4" /></button>
            </div>
         </header>

         {activeTab === 'dashboard' && renderDashboard()}
         {activeTab === 'sales' && renderSalesEntry()}
         {activeTab === 'metas' && renderMetas()}
         {activeTab === 'settings' && renderSettings()}

      </main>
    </div>
  );
}