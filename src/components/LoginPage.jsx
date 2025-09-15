import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { useUser } from '../contexts/UserContext';

function LoginPage({ onSwitchToRegister }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading } = useUser();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(phone, password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-800/20 via-purple-800/20 to-indigo-800/20"></div>
      
      <Card className="w-full max-w-md bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-4">
            <span className="text-2xl font-bold text-white">🎰</span>
          </div>
          <CardTitle className="text-2xl font-bold text-white">เข้าสู่ระบบ</CardTitle>
          <CardDescription className="text-gray-300">ยินดีต้อนรับสู่ระบบคาสิโนออนไลน์</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-white">เบอร์โทรศัพท์</Label>
              <Input 
                id="phone"
                type="text"
                placeholder="กรอกเบอร์โทรศัพท์"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:ring-purple-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-white">รหัสผ่าน</Label>
              <Input
                id="password"
                type="password"
                placeholder="กรอกรหัสผ่าน"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:ring-purple-500"
              />
            </div>
            <Button type="submit" className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold py-2 px-4 rounded-md transition duration-300">
              เข้าสู่ระบบ
            </Button>
          </form>
          <div className="mt-4 text-center">
            <Button variant="link" className="text-gray-300 hover:text-white" onClick={() => console.log("Forgot password clicked")}>
              ลืมรหัสผ่าน?
            </Button>
            <Button variant="link" className="text-yellow-400 hover:text-yellow-300" onClick={onSwitchToRegister}>
              สมัครสมาชิก
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default LoginPage;

