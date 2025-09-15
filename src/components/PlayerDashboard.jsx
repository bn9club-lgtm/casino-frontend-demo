import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import {
  Wallet,
  Plus,
  Minus,
  History,
  Settings,
  LogOut,
  TrendingUp,
  Gift,
  Bell
} from 'lucide-react';
import { useUser } from '../contexts/UserContext.jsx';
import { getUserDataApi, depositApi, withdrawApi } from '../services/api.js';
import DepositModal from './DepositModal.jsx';
import WithdrawModal from './WithdrawModal.jsx';
import BonusModal from './BonusModal.jsx';
import LoadingSpinner from './LoadingSpinner.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';

function PlayerDashboard() {
  const { currentUser, logout, setCurrentUser } = useUser();
  const [playerData, setPlayerData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [bonusModalOpen, setBonusModalOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchPlayerData = async () => {
      if (currentUser && currentUser.role === 'player') {
        setLoading(true);
        try {
          const response = await getUserDataApi(currentUser.phone);
          if (response.success) {
            setPlayerData(response.user);
            // Update currentUser balance and transactions in context if needed, but avoid infinite loop
            setCurrentUser(prev => ({ ...prev, balance: response.user.balance, transactions: response.user.transactions }));
          } else {
            setPlayerData(null);
            // alert(response.message);
          }
        } catch (error) {
          console.error("Failed to fetch player data:", error);
          setPlayerData(null);
          // alert("Failed to fetch player data.");
        } finally {
          setLoading(false);
        }
      } else {
        setPlayerData(null);
        setLoading(false);
      }
    };

    fetchPlayerData();
  }, [currentUser, setCurrentUser]); // Include setCurrentUser in dependency array if it's stable

  const confirmLogout = async () => {
    setActionLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      logout();
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeposit = async (amount) => {
    if (currentUser && currentUser.role === 'player') {
      const response = await depositApi(currentUser.phone, amount);
      if (response.success) {
        setPlayerData(prev => ({ ...prev, balance: response.newBalance, transactions: [response.transaction, ...prev.transactions] }));
        setCurrentUser(prev => ({ ...prev, balance: response.newBalance }));
        alert('เติมเงินสำเร็จ!');
      } else {
        alert(response.message);
      }
    }
    setDepositModalOpen(false);
  };

  const handleWithdraw = async (amount) => {
    if (currentUser && currentUser.role === 'player') {
      const response = await withdrawApi(currentUser.phone, amount);
      if (response.success) {
        setPlayerData(prev => ({ ...prev, balance: response.newBalance, transactions: [response.transaction, ...prev.transactions] }));
        setCurrentUser(prev => ({ ...prev, balance: response.newBalance }));
        alert('ถอนเงินสำเร็จ! (รอดำเนินการ)');
      } else {
        alert(response.message);
      }
    }
    setWithdrawModalOpen(false);
  };

  const handleClaimBonus = async (amount) => {
    if (currentUser && currentUser.role === 'player') {
      // จำลองการเพิ่มโบนัส
      const newBalance = playerData.balance + amount;
      const bonusTransaction = {
        id: Date.now(),
        type: 'bonus',
        amount: amount,
        date: new Date().toLocaleString('th-TH'),
        status: 'completed'
      };
      
      setPlayerData(prev => ({ 
        ...prev, 
        balance: newBalance, 
        transactions: [bonusTransaction, ...prev.transactions] 
      }));
      setCurrentUser(prev => ({ ...prev, balance: newBalance }));
      alert(`รับโบนัส ฿${amount.toLocaleString()} สำเร็จ!`);
    }
    setBonusModalOpen(false);
  };

  if (!currentUser || currentUser.role !== 'player') {
    return <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center text-white text-2xl">Access Denied or Not Logged In</div>;
  }

  if (loading || !playerData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
        <LoadingSpinner size="large" text="กำลังโหลดข้อมูลผู้เล่น..." />
      </div>
    );
  }

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'deposit': return <Plus className="h-4 w-4 text-green-500" />;
      case 'withdraw': return <Minus className="h-4 w-4 text-red-500" />;
      case 'bet': return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case 'bonus': return <Gift className="h-4 w-4 text-yellow-500" />;
      default: return <History className="h-4 w-4" />;
    }
  };

  const getTransactionText = (type) => {
    switch (type) {
      case 'deposit': return 'ฝากเงิน';
      case 'withdraw': return 'ถอนเงิน';
      case 'bet': return 'เดิมพัน';
      case 'bonus': return 'โบนัส';
      default: return 'ธุรกรรม';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <Badge variant="default" className="bg-green-500">สำเร็จ</Badge>;
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-500">รอดำเนินการ</Badge>;
      case 'failed':
        return <Badge variant="destructive">ล้มเหลว</Badge>;
      default:
        return <Badge variant="outline">ไม่ทราบสถานะ</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <header className="bg-black/20 backdrop-blur-lg border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <span className="text-xl font-bold text-white">🎰</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Casino Online</h1>
                <p className="text-sm text-gray-300">ยินดีต้อนรับ, {currentUser?.phone}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                <Settings className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                className="text-white hover:bg-white/10"
                onClick={() => setShowLogoutConfirm(true)}
              >
                <LogOut className="h-4 w-4 mr-2" />
                ออกจากระบบ
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 bg-gradient-to-r from-purple-600 to-blue-600 border-0 text-white">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Wallet className="h-5 w-5" />
                <span>ยอดเงินคงเหลือ</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-4">
                ฿{playerData.balance.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </div>
              <div className="flex space-x-4">
                <Button onClick={() => setDepositModalOpen(true)} className="bg-green-500 hover:bg-green-600 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  เติมเงิน
                </Button>
                <Button onClick={() => setWithdrawModalOpen(true)} className="bg-red-500 hover:bg-red-600 text-white">
                  <Minus className="h-4 w-4 mr-2" />
                  ถอนเงิน
                </Button>
                <Button onClick={() => setBonusModalOpen(true)} className="bg-yellow-500 hover:bg-yellow-600 text-black">
                  <Gift className="h-4 w-4 mr-2" />
                  โบนัส
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card className="bg-white/10 backdrop-blur-lg border-white/20">
              <CardHeader>
                <CardTitle className="text-white text-sm">สถิติวันนี้</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">เดิมพันทั้งหมด</span>
                    <span className="text-white font-semibold">฿2,500</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">กำไร/ขาดทุน</span>
                    <span className="text-green-400 font-semibold">+฿750</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-lg border-white/20">
              <CardHeader>
                <CardTitle className="text-white text-sm flex items-center">
                  <Gift className="h-4 w-4 mr-2" />
                  โปรโมชั่น
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-gray-300">
                  รับโบนัสฝากครั้งแรก 100%
                </p>
                <Button 
                  size="sm" 
                  className="w-full mt-2 bg-yellow-500 hover:bg-yellow-600 text-black"
                  onClick={() => setBonusModalOpen(true)}
                >
                  รับโบนัส
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="mt-6 bg-white/10 backdrop-blur-lg border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <History className="h-5 w-5 mr-2" />
              ธุรกรรมล่าสุด
            </CardTitle>
            <CardDescription className="text-gray-300">
              รายการธุรกรรม {playerData.transactions.length} รายการล่าสุด
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {playerData.transactions.length > 0 ? (
                playerData.transactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getTransactionIcon(transaction.type)}
                      <div>
                        <p className="text-white font-medium">{getTransactionText(transaction.type)}</p>
                        <p className="text-xs text-gray-400">{transaction.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-semibold">
                        {transaction.type === 'withdraw' || transaction.type === 'bet' ? '-' : '+'}
                        ฿{transaction.amount.toLocaleString()}
                      </p>
                      {getStatusBadge(transaction.status)}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-center">ยังไม่มีธุรกรรม</p>
              )}
            </div>
            <Button variant="outline" className="w-full mt-4 border-white/20 text-white hover:bg-white/10">
              ดูธุรกรรมทั้งหมด
            </Button>
          </CardContent>
        </Card>

        <div className="mt-8">
          <h2 className="text-2xl font-bold text-white mb-6">หมวดหมู่เกม</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: 'สล็อต', icon: '🎰', color: 'from-red-500 to-pink-500' },
              { name: 'บาคาร่า', icon: '🃏', color: 'from-blue-500 to-cyan-500' },
              { name: 'รูเล็ต', icon: '🎯', color: 'from-green-500 to-emerald-500' },
              { name: 'ไฮโล', icon: '🎲', color: 'from-purple-500 to-violet-500' },
            ].map((game, index) => (
              <Card key={index} className={`bg-gradient-to-r ${game.color} border-0 cursor-pointer hover:scale-105 transition-transform`}>
                <CardContent className="p-6 text-center">
                  <div className="text-4xl mb-2">{game.icon}</div>
                  <h3 className="text-white font-semibold">{game.name}</h3>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Modals */}
      <DepositModal
        isOpen={depositModalOpen}
        onClose={() => setDepositModalOpen(false)}
        onDeposit={handleDeposit}
        currentBalance={playerData.balance}
      />
      
      <WithdrawModal
        isOpen={withdrawModalOpen}
        onClose={() => setWithdrawModalOpen(false)}
        onWithdraw={handleWithdraw}
        currentBalance={playerData.balance}
      />
      
      <BonusModal
        isOpen={bonusModalOpen}
        onClose={() => setBonusModalOpen(false)}
        onClaimBonus={handleClaimBonus}
        currentBalance={playerData.balance}
        userLevel={currentUser?.level || 1}
      />

      <ConfirmDialog
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={confirmLogout}
        title="ออกจากระบบ"
        message="คุณแน่ใจหรือไม่ที่จะออกจากระบบ?"
        type="warning"
        confirmText="ออกจากระบบ"
        cancelText="ยกเลิก"
        loading={actionLoading}
      />
    </div>
  );
}

export default PlayerDashboard;

