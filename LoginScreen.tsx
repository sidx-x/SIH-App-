import { useState } from 'react';
import { Mail, Eye, EyeOff, GraduationCap, Shield, Key } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ForgotPassword } from './ForgotPassword';

interface LoginScreenProps {
  onLogin: (credentials: any) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [universityId, setUniversityId] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginMethod, setLoginMethod] = useState<'email' | 'universityId' | 'teacher'>('email');
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const handleLogin = async () => {
    if (!validateCredentials()) {
      alert('Please check your credentials');
      return;
    }

    setIsLoading(true);
    
    try {
      const credentials = {
        email: loginMethod === 'email' ? email : undefined,
        universityId: loginMethod === 'universityId' ? universityId : undefined,
        teacherId: loginMethod === 'teacher' ? teacherId : undefined,
        password,
        loginMethod
      };
      
      onLogin(credentials);
    } catch (error) {
      alert(error.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const validateCredentials = () => {
    switch (loginMethod) {
      case 'email':
        return email.trim() !== '' && password.trim() !== '';
      case 'universityId':
        return universityId.trim() !== '' && password.trim() !== '';
      case 'teacher':
        return teacherId.trim() !== '' && password.trim() !== '';
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-sm p-8 bg-white/80 backdrop-blur-sm border-0 shadow-xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-400 to-green-400 rounded-3xl mb-4">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl mb-2 text-gray-800">Welcome Back</h1>
          <p className="text-gray-500">Sign in to your student account</p>
        </div>

        <Tabs value={loginMethod} onValueChange={(value) => setLoginMethod(value as any)} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-gray-100 rounded-2xl p-1">
            <TabsTrigger value="email" className="rounded-xl text-xs">Email</TabsTrigger>
            <TabsTrigger value="universityId" className="rounded-xl text-xs">ID</TabsTrigger>
            <TabsTrigger value="teacher" className="rounded-xl text-xs">Teacher</TabsTrigger>
          </TabsList>

          <TabsContent value="email" className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm text-gray-600">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="email"
                  placeholder="wadherasiddhant@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-gray-50/50 border-gray-200 rounded-2xl h-12"
                />
              </div>
            </div>
          </TabsContent>



          <TabsContent value="universityId" className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm text-gray-600">University ID</label>
              <div className="relative">
                <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="s69909"
                  value={universityId}
                  onChange={(e) => setUniversityId(e.target.value)}
                  className="pl-10 bg-gray-50/50 border-gray-200 rounded-2xl h-12"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="teacher" className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm text-gray-600">Teacher ID</label>
              <div className="relative">
                <GraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="456789"
                  value={teacherId}
                  onChange={(e) => setTeacherId(e.target.value)}
                  className="pl-10 bg-gray-50/50 border-gray-200 rounded-2xl h-12"
                />
              </div>
            </div>
          </TabsContent>

          <div className="space-y-2">
            <label className="text-sm text-gray-600">Password</label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your secure password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10 bg-gray-50/50 border-gray-200 rounded-2xl h-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <Button
            onClick={handleLogin}
            disabled={isLoading || !validateCredentials()}
            className="w-full h-12 bg-gradient-to-r from-blue-400 to-green-400 hover:from-blue-500 hover:to-green-500 text-white rounded-2xl transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Authenticating...
              </div>
            ) : (
              'Secure Sign In'
            )}
          </Button>

          <div className="text-center space-y-2">
            <button 
              onClick={() => setShowForgotPassword(true)}
              className="text-blue-400 hover:text-blue-500 text-sm transition-colors flex items-center gap-1 mx-auto"
            >
              <Key className="w-3 h-3" />
              Forgot your password?
            </button>
            <p className="text-xs text-gray-400">
              🔒 Your data is encrypted and secure
            </p>
          </div>
        </Tabs>
      </Card>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <ForgotPassword onBack={() => setShowForgotPassword(false)} />
      )}
    </div>
  );
}