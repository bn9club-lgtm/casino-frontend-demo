import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import {
  X,
  Gift,
  Star,
  Clock,
  CheckCircle,
  AlertCircle,
  Coins,
  Trophy,
  Calendar,
  Users
} from 'lucide-react';

function BonusModal({ isOpen, onClose, onClaimBonus, currentBalance, userLevel = 1 }) {
  const [selectedBonus, setSelectedBonus] = useState(null);
  const [claimedBonuses, setClaimedBonuses] = useState([]);
  const [step, setStep] = useState(1); // 1: รายการโบนัส, 2: รายละเอียด, 3: สำเร็จ

  const bonusTypes = [
    {
      id: 'welcome',
      title: 'โบนัสสมาชิกใหม่',
      description: 'รับโบนัส 100% สำหรับการฝากครั้งแรก',
      icon: <Gift className="h-8 w-8" />,
      color: 'from-purple-500 to-pink-500',
      amount: 'ได้สูงสุด ฿5,000',
      conditions: ['ฝากขั้นต่ำ ฿100', 'ใช้ได้เฉพาะสมาชิกใหม่', 'ต้องเทิร์น 15 เท่า'],
      available: !claimedBonuses.includes('welcome'),
      expiry: '30 วัน',
      type: 'percentage',
      value: 100,
      maxAmount: 5000,
      minDeposit: 100,
      turnover: 15
    },
    {
      id: 'daily',
      title: 'โบนัสรายวัน',
      description: 'รับโบนัสฟรี ฿50 ทุกวัน',
      icon: <Calendar className="h-8 w-8" />,
      color: 'from-blue-500 to-cyan-500',
      amount: '฿50',
      conditions: ['เข้าสู่ระบบทุกวัน', 'ไม่ต้องฝากเงิน', 'ต้องเทิร์น 5 เท่า'],
      available: !claimedBonuses.includes('daily_' + new Date().toDateString()),
      expiry: '24 ชั่วโมง',
      type: 'fixed',
      value: 50,
      turnover: 5
    },
    {
      id: 'reload',
      title: 'โบนัสเติมเงิน',
      description: 'รับโบนัส 50% เมื่อฝากเงินเพิ่ม',
      icon: <Coins className="h-8 w-8" />,
      color: 'from-green-500 to-emerald-500',
      amount: 'ได้สูงสุด ฿2,000',
      conditions: ['ฝากขั้นต่ำ ฿200', 'ใช้ได้ 3 ครั้งต่อสัปดาห์', 'ต้องเทิร์น 10 เท่า'],
      available: true,
      expiry: '7 วัน',
      type: 'percentage',
      value: 50,
      maxAmount: 2000,
      minDeposit: 200,
      turnover: 10
    },
    {
      id: 'vip',
      title: 'โบนัส VIP',
      description: 'โบนัสพิเศษสำหรับสมาชิก VIP',
      icon: <Trophy className="h-8 w-8" />,
      color: 'from-yellow-500 to-orange-500',
      amount: 'ได้สูงสุด ฿10,000',
      conditions: ['เฉพาะสมาชิก VIP', 'ฝากขั้นต่ำ ฿1,000', 'ต้องเทิร์น 20 เท่า'],
      available: userLevel >= 3,
      expiry: '14 วัน',
      type: 'percentage',
      value: 75,
      maxAmount: 10000,
      minDeposit: 1000,
      turnover: 20
    },
    {
      id: 'referral',
      title: 'โบนัสแนะนำเพื่อน',
      description: 'รับโบนัส ฿200 เมื่อแนะนำเพื่อน',
      icon: <Users className="h-8 w-8" />,
      color: 'from-indigo-500 to-purple-500',
      amount: '฿200 ต่อคน',
      conditions: ['เพื่อนต้องฝากขั้นต่ำ ฿500', 'ไม่จำกัดจำนวน', 'ไม่ต้องเทิร์น'],
      available: true,
      expiry: 'ไม่มีวันหมดอายุ',
      type: 'referral',
      value: 200,
      turnover: 0
    },
    {
      id: 'cashback',
      title: 'คืนเงินรายสัปดาห์',
      description: 'รับคืนเงิน 10% จากยอดเสีย',
      icon: <Star className="h-8 w-8" />,
      color: 'from-red-500 to-pink-500',
      amount: 'ได้สูงสุด ฿1,000',
      conditions: ['คำนวณจากยอดเสียรายสัปดาห์', 'ขั้นต่ำ ฿100', 'ไม่ต้องเทิร์น'],
      available: true,
      expiry: '7 วัน',
      type: 'cashback',
      value: 10,
      maxAmount: 1000,
      turnover: 0
    }
  ];

  useEffect(() => {
    // โหลดข้อมูลโบนัสที่เคยรับแล้วจาก localStorage
    const claimed = JSON.parse(localStorage.getItem('claimedBonuses') || '[]');
    setClaimedBonuses(claimed);
  }, []);

  const handleBonusSelect = (bonus) => {
    setSelectedBonus(bonus);
    setStep(2);
  };

  const handleClaimBonus = () => {
    if (!selectedBonus) return;

    let bonusAmount = 0;
    
    switch (selectedBonus.type) {
      case 'fixed':
        bonusAmount = selectedBonus.value;
        break;
      case 'percentage':
        // สำหรับโบนัสเปอร์เซ็นต์ จำลองการฝากเงิน
        const depositAmount = selectedBonus.minDeposit || 100;
        bonusAmount = Math.min(depositAmount * (selectedBonus.value / 100), selectedBonus.maxAmount || selectedBonus.value);
        break;
      case 'referral':
        bonusAmount = selectedBonus.value;
        break;
      case 'cashback':
        // จำลองยอดเสีย
        const lossAmount = 1000;
        bonusAmount = Math.min(lossAmount * (selectedBonus.value / 100), selectedBonus.maxAmount || selectedBonus.value);
        break;
      default:
        bonusAmount = selectedBonus.value;
    }

    // บันทึกโบนัสที่รับแล้ว
    const newClaimedBonuses = [...claimedBonuses, selectedBonus.id];
    if (selectedBonus.id === 'daily') {
      newClaimedBonuses.push('daily_' + new Date().toDateString());
    }
    setClaimedBonuses(newClaimedBonuses);
    localStorage.setItem('claimedBonuses', JSON.stringify(newClaimedBonuses));

    // เรียกฟังก์ชันเพิ่มโบนัส
    onClaimBonus(bonusAmount);
    setStep(3);

    // ปิด modal หลังจาก 3 วินาที
    setTimeout(() => {
      handleClose();
    }, 3000);
  };

  const handleClose = () => {
    setStep(1);
    setSelectedBonus(null);
    onClose();
  };

  const getBonusStatus = (bonus) => {
    if (!bonus.available) {
      return { status: 'unavailable', text: 'ไม่สามารถใช้ได้', color: 'bg-gray-500' };
    }
    if (claimedBonuses.includes(bonus.id) || 
        (bonus.id === 'daily' && claimedBonuses.includes('daily_' + new Date().toDateString()))) {
      return { status: 'claimed', text: 'รับแล้ว', color: 'bg-green-500' };
    }
    return { status: 'available', text: 'รับได้', color: 'bg-blue-500' };
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl bg-white/10 backdrop-blur-lg border-white/20 text-white max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl flex items-center space-x-2">
              <Gift className="h-6 w-6" />
              <span>โบนัสและโปรโมชั่น</span>
            </CardTitle>
            <CardDescription className="text-gray-300">
              เลือกรับโบนัสที่คุณต้องการ
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={handleClose} className="text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent>
          {step === 1 && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 p-4 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Star className="h-6 w-6 text-yellow-400" />
                  <div>
                    <h3 className="font-semibold text-yellow-200">สถานะสมาชิก: VIP Level {userLevel}</h3>
                    <p className="text-sm text-yellow-300">ยอดเงินคงเหลือ: ฿{currentBalance.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {bonusTypes.map((bonus) => {
                  const status = getBonusStatus(bonus);
                  return (
                    <Card 
                      key={bonus.id}
                      className={`bg-gradient-to-r ${bonus.color} border-0 cursor-pointer hover:scale-105 transition-transform ${
                        status.status === 'unavailable' ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                      onClick={() => status.status === 'available' && handleBonusSelect(bonus)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          {bonus.icon}
                          <Badge className={`${status.color} text-white`}>
                            {status.text}
                          </Badge>
                        </div>
                        <h4 className="font-semibold text-white mb-2">{bonus.title}</h4>
                        <p className="text-sm text-white/90 mb-3">{bonus.description}</p>
                        <div className="space-y-1 text-xs text-white/80">
                          <div className="flex items-center space-x-1">
                            <Coins className="h-3 w-3" />
                            <span>{bonus.amount}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="h-3 w-3" />
                            <span>หมดอายุ: {bonus.expiry}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <div className="bg-blue-500/20 border border-blue-500/30 p-4 rounded-lg">
                <h4 className="font-semibold mb-2 flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5" />
                  <span>เงื่อนไขการใช้โบนัส</span>
                </h4>
                <ul className="text-sm text-blue-200 space-y-1">
                  <li>• โบนัสทุกประเภทมีเงื่อนไขการเทิร์นโอเวอร์</li>
                  <li>• ไม่สามารถถอนโบนัสได้ทันที ต้องเล่นตามเงื่อนไขก่อน</li>
                  <li>• โบนัสมีวันหมดอายุ กรุณาใช้ภายในเวลาที่กำหนด</li>
                  <li>• สามารถรับโบนัสได้เพียงครั้งละ 1 โบนัส</li>
                </ul>
              </div>
            </div>
          )}

          {step === 2 && selectedBonus && (
            <div className="space-y-6">
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" onClick={() => setStep(1)} className="text-white hover:bg-white/10">
                  ← กลับ
                </Button>
                <h3 className="text-lg font-semibold">รายละเอียดโบนัส</h3>
              </div>

              <Card className={`bg-gradient-to-r ${selectedBonus.color} border-0`}>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4 mb-4">
                    {selectedBonus.icon}
                    <div>
                      <h3 className="text-xl font-bold text-white">{selectedBonus.title}</h3>
                      <p className="text-white/90">{selectedBonus.description}</p>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white">{selectedBonus.amount}</div>
                </CardContent>
              </Card>

              <div className="bg-white/5 p-4 rounded-lg">
                <h4 className="font-semibold mb-3">เงื่อนไขและข้อกำหนด</h4>
                <ul className="space-y-2">
                  {selectedBonus.conditions.map((condition, index) => (
                    <li key={index} className="flex items-start space-x-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>{condition}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white/5 p-4 rounded-lg">
                <h4 className="font-semibold mb-3">ข้อมูลเพิ่มเติม</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-300">ประเภทโบนัส:</span>
                    <p className="font-semibold">{selectedBonus.type === 'fixed' ? 'จำนวนคงที่' : 
                                                   selectedBonus.type === 'percentage' ? 'เปอร์เซ็นต์' :
                                                   selectedBonus.type === 'referral' ? 'แนะนำเพื่อน' : 'คืนเงิน'}</p>
                  </div>
                  <div>
                    <span className="text-gray-300">วันหมดอายุ:</span>
                    <p className="font-semibold">{selectedBonus.expiry}</p>
                  </div>
                  {selectedBonus.turnover > 0 && (
                    <div>
                      <span className="text-gray-300">เทิร์นโอเวอร์:</span>
                      <p className="font-semibold">{selectedBonus.turnover} เท่า</p>
                    </div>
                  )}
                  {selectedBonus.maxAmount && (
                    <div>
                      <span className="text-gray-300">จำนวนสูงสุด:</span>
                      <p className="font-semibold">฿{selectedBonus.maxAmount.toLocaleString()}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-yellow-500/20 border border-yellow-500/30 p-4 rounded-lg">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-yellow-200">
                    <p className="font-semibold mb-1">ข้อควรระวัง</p>
                    <p>การรับโบนัสนี้จะไม่สามารถยกเลิกได้ และต้องปฏิบัติตามเงื่อนไขที่กำหนด</p>
                  </div>
                </div>
              </div>

              <div className="flex space-x-4">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1 border-white/20 text-white hover:bg-white/10">
                  ยกเลิก
                </Button>
                <Button onClick={handleClaimBonus} className="flex-1 bg-green-600 hover:bg-green-700">
                  รับโบนัสนี้
                </Button>
              </div>
            </div>
          )}

          {step === 3 && selectedBonus && (
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <CheckCircle className="h-16 w-16 text-green-500" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">รับโบนัสสำเร็จ!</h3>
                <p className="text-gray-300">โบนัสได้ถูกเพิ่มเข้าบัญชีของคุณแล้ว</p>
              </div>
              <Card className={`bg-gradient-to-r ${selectedBonus.color} border-0`}>
                <CardContent className="p-4">
                  <div className="text-center">
                    <h4 className="font-semibold text-white mb-2">{selectedBonus.title}</h4>
                    <div className="text-2xl font-bold text-white">{selectedBonus.amount}</div>
                  </div>
                </CardContent>
              </Card>
              <div className="bg-white/5 p-4 rounded-lg">
                <p className="text-sm text-gray-300">
                  โบนัสจะหมดอายุใน <span className="font-semibold">{selectedBonus.expiry}</span>
                  {selectedBonus.turnover > 0 && (
                    <span> และต้องเทิร์น <span className="font-semibold">{selectedBonus.turnover} เท่า</span></span>
                  )}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default BonusModal;
