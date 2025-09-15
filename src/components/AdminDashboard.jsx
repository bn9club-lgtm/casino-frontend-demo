import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser } from "../contexts/UserContext";
import { getAdminStatsApi, getMembersApi, getTransactionsApi } from "../services/api.js";
import MemberManagement from './MemberManagement.jsx';
import TransactionManagement from './TransactionManagement.jsx';

function AdminDashboard() {
  const { currentUser, logout } = useUser();
  const [stats, setStats] = useState(null);
  const [members, setMembers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (currentUser && currentUser.role === 'admin') {
        setLoading(true);
        try {
          const [statsResponse, membersResponse, transactionsResponse] = await Promise.all([
            getAdminStatsApi(),
            getMembersApi(),
            getTransactionsApi()
          ]);

          if (statsResponse.success) {
            setStats(statsResponse.stats);
          }

          if (membersResponse.success) {
            setMembers(membersResponse.members);
          }

          if (transactionsResponse.success) {
            setTransactions(transactionsResponse.transactions);
          }
        } catch (error) {
          console.error("Failed to fetch admin data:", error);
        }
        setLoading(false);
      }
    };
    fetchData();
  }, [currentUser]);

  // Handlers for member management
  const handleUpdateMember = (updatedMember) => {
    setMembers(prev => prev.map(member => 
      member.id === updatedMember.id ? updatedMember : member
    ));
  };

  const handleDeleteMember = (memberId) => {
    setMembers(prev => prev.filter(member => member.id !== memberId));
  };

  const handleAddMember = (newMember) => {
    setMembers(prev => [...prev, { ...newMember, id: Date.now() }]);
  };

  // Handlers for transaction management
  const handleUpdateTransaction = (updatedTransaction) => {
    setTransactions(prev => prev.map(transaction => 
      transaction.id === updatedTransaction.id ? updatedTransaction : transaction
    ));
  };

  const handleApproveTransaction = (transactionId) => {
    setTransactions(prev => prev.map(transaction => 
      transaction.id === transactionId 
        ? { ...transaction, status: 'completed' }
        : transaction
    ));
  };

  const handleRejectTransaction = (transactionId) => {
    setTransactions(prev => prev.map(transaction => 
      transaction.id === transactionId 
        ? { ...transaction, status: 'failed' }
        : transaction
    ));
  };

  if (!currentUser || currentUser.role !== 'admin') {
    return <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center text-white text-2xl">Access Denied</div>;
  }

  if (loading || !stats) {
    return <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center text-white text-2xl">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 text-white p-4">
      <header className="flex justify-between items-center mb-8">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-xl font-bold">🛡️</span>
          </div>
          <h1 className="text-2xl font-bold">Admin Panel</h1>
        </div>
        <Button variant="ghost" className="text-white" onClick={logout}>ออกจากระบบ</Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-gray-300">สมาชิกทั้งหมด</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.totalPlayers}</p>
          </CardContent>
        </Card>
        <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-gray-300">สมาชิกออนไลน์</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.onlinePlayers}</p>
          </CardContent>
        </Card>
        <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-gray-300">ยอดฝากวันนี้</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">฿{stats.todayDeposit.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-gray-300">รอถอนเงิน</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.pendingWithdrawals}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="grid w-full grid-cols-5 bg-white/10 text-white">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="members">จัดการสมาชิก</TabsTrigger>
          <TabsTrigger value="transactions">รายการเดินบัญชี</TabsTrigger>
          <TabsTrigger value="reports">รายงาน</TabsTrigger>
          <TabsTrigger value="settings">ตั้งค่า</TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
              <CardHeader>
                <CardTitle>สมาชิกใหม่ล่าสุด</CardTitle>
              </CardHeader>
              <CardContent>
                <p>ฟีเจอร์นี้จะพัฒนาในขั้นตอนถัดไป</p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
              <CardHeader>
                <CardTitle>ธุรกรรมรอดำเนินการ</CardTitle>
              </CardHeader>
              <CardContent>
                <p>ฟีเจอร์นี้จะพัฒนาในขั้นตอนถัดไป</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="members" className="mt-4">
          <MemberManagement
            members={members}
            onUpdateMember={handleUpdateMember}
            onDeleteMember={handleDeleteMember}
            onAddMember={handleAddMember}
          />
        </TabsContent>
        <TabsContent value="transactions" className="mt-4">
          <TransactionManagement
            transactions={transactions}
            onUpdateTransaction={handleUpdateTransaction}
            onApproveTransaction={handleApproveTransaction}
            onRejectTransaction={handleRejectTransaction}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminDashboard;

