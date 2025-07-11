"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, logIn, signUp, getUserTypeFromEmail } from '@/utils/supabase';
import Link from 'next/link';
import { GraduationCap, Building2, User, Mail, Lock, UserCheck, AlertTriangle } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [selectedRole, setSelectedRole] = useState<'student' | 'recruiter' | null>(null);
  const [detectedUserType, setDetectedUserType] = useState<'student' | 'recruiter' | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const router = useRouter();

  // Check if user is already logged in
  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        router.push('/dashboard'); // Redirect to dashboard if logged in
      }
    };
    
    checkUser();
  }, [router]);

  // Detect user type when email changes (only if role is not manually selected)
  useEffect(() => {
    if (email && !isLogin && !selectedRole) {
      const userType = getUserTypeFromEmail(email);
      setDetectedUserType(userType === 'student' || userType === 'recruiter' ? userType : null);
    } else if (selectedRole) {
      setDetectedUserType(selectedRole);
    } else {
      setDetectedUserType(null);
    }
  }, [email, isLogin, selectedRole]);

  // Reset hasSubmitted when switching between login/signup or role
  useEffect(() => {
    setHasSubmitted(false);
  }, [isLogin, selectedRole]);

  const handleRoleSelection = (role: 'student' | 'recruiter') => {
    setSelectedRole(role);
    setDetectedUserType(role);
    setMessage(''); // Clear any previous messages
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setHasSubmitted(true);
    setLoading(true);
    setMessage('');
    
    try {
      if (isLogin) {
        const result = await logIn(email, password);
        if (result.error) {
          setMessage(result.error.message);
        } else if (result.user && result.profile) {
          // Redirect based on user type
          if (result.profile.user_type === 'student') {
            router.push('/dashboard');
          } else {
            router.push('/recruit');
          }
        }
      } else {
        // Validate required fields during signup
        if (!firstName.trim() || !lastName.trim()) {
          setMessage('First name and last name are required');
          setLoading(false);
          return;
        }

        if (!email.trim()) {
          setMessage('Email is required');
          setLoading(false);
          return;
        }

        if (!password.trim()) {
          setMessage('Password is required');
          setLoading(false);
          return;
        }

        // Validate student-specific requirements
        if (selectedRole === 'student') {
          if (!username.trim()) {
            setMessage('Username is required for students');
            setLoading(false);
            return;
          }
          
          // Validate .edu email for students
          const userType = getUserTypeFromEmail(email);
          if (userType !== 'student') {
            setMessage('Students must use a .edu email address');
            setLoading(false);
            return;
          }
        }

        // Validate recruiter-specific requirements
        if (selectedRole === 'recruiter') {
          if (!companyName.trim()) {
            setMessage('Company name is required for recruiters');
            setLoading(false);
            return;
          }
          
          // Validate work email for recruiters
          const userType = getUserTypeFromEmail(email);
          if (userType !== 'recruiter') {
            setMessage('Recruiters must use a work email address');
            setLoading(false);
            return;
          }
        }
        
        const result = await signUp(email, password, username || `${firstName.toLowerCase()}.${lastName.toLowerCase()}`, firstName, lastName, companyName);
        if (result.error) {
          setMessage(result.error.message);
        } else if (result.user) {
          setMessage(`Sign up successful! You'll be joining as a ${result.userType}. Please check your email for verification.`);
          // Clear form
          setEmail('');
          setPassword('');
          setUsername('');
          setFirstName('');
          setLastName('');
          setCompanyName('');
          setSelectedRole(null);
        }
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getEmailPlaceholder = () => {
    if (isLogin) return 'Email address';
    if (selectedRole === 'student') return 'Please use your .edu email address';
    if (selectedRole === 'recruiter') return 'Please use your work email address';
    return 'Email address';
  };

  // Helper to check if student email is invalid (only after submit)
  const isStudentEmailInvalid =
    hasSubmitted && selectedRole === 'student' && email && getUserTypeFromEmail(email) !== 'student';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
            {isLogin ? 'Sign in to your account' : 'Create a new account'}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {isLogin ? 'Welcome back!' : 'Join our platform to learn and grow'}
          </p>
        </div>
        
        {/* Alert for invalid student email */}
        {!isLogin && isStudentEmailInvalid && (
          <div className="flex items-center gap-3 rounded-md bg-yellow-100 border border-yellow-400 p-4 mb-2">
            <AlertTriangle className="h-5 w-5 text-yellow-700" />
            <span className="text-sm text-yellow-900 font-medium">Students must use a .edu email address</span>
          </div>
        )}

        {message && (
          <div className="rounded-md bg-blue-50 p-4">
            <div className="text-sm text-blue-700">{message}</div>
          </div>
        )}

        {!isLogin && !selectedRole && (
          <div className="text-center">
            <p className="text-sm font-medium text-gray-700 mb-4">I am a...</p>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleRoleSelection('student')}
                className="flex flex-col items-center p-6 bg-white rounded-lg border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
              >
                <GraduationCap className="h-12 w-12 text-blue-600 mb-3" />
                <span className="text-lg font-semibold text-gray-900">Student</span>
                <span className="text-xs text-gray-500 mt-1">Learning & Growing</span>
              </button>
              
              <button
                type="button"
                onClick={() => handleRoleSelection('recruiter')}
                className="flex flex-col items-center p-6 bg-white rounded-lg border-2 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-200"
              >
                <Building2 className="h-12 w-12 text-emerald-600 mb-3" />
                <span className="text-lg font-semibold text-gray-900">Employer</span>
                <span className="text-xs text-gray-500 mt-1">Hiring & Recruiting</span>
              </button>
            </div>
          </div>
        )}

        {!isLogin && selectedRole && (
          <div className={`rounded-md p-4 ${
            selectedRole === 'student' ? 'bg-blue-50 border border-blue-200' : 'bg-emerald-50 border border-emerald-200'
          }`}>
            <div className="flex items-center gap-3">
              {selectedRole === 'student' ? (
                <GraduationCap className="h-5 w-5 text-blue-600" />
              ) : (
                <Building2 className="h-5 w-5 text-emerald-600" />
              )}
              <div>
                <p className={`text-sm font-medium ${
                  selectedRole === 'student' ? 'text-blue-800' : 'text-emerald-800'
                }`}>
                  {selectedRole === 'student' ? 'Student Account' : 'Recruiter Account'}
                </p>
                <p className={`text-xs ${
                  selectedRole === 'student' ? 'text-blue-600' : 'text-emerald-600'
                }`}>
                  {selectedRole === 'student' 
                    ? 'You\'ll have access to learning modules, challenges, and competitions.' 
                    : 'You\'ll have access to job posting and applicant management tools.'
                  }
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedRole(null);
                setDetectedUserType(null);
                setMessage('');
              }}
              className="mt-2 text-xs text-gray-500 hover:text-gray-700 underline"
            >
              Change selection
            </button>
          </div>
        )}
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {!isLogin && (
              <>
                {/* First Name and Last Name */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="firstName" className="sr-only">First name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        id="firstName"
                        name="firstName"
                        type="text"
                        required
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="First name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="lastName" className="sr-only">Last name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        id="lastName"
                        name="lastName"
                        type="text"
                        required
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="Last name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Username - only show for students */}
                {selectedRole === 'student' && (
                  <div>
                    <label htmlFor="username" className="sr-only">Username</label>
                    <div className="relative">
                      <UserCheck className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        id="username"
                        name="username"
                        type="text"
                        required
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {/* Company Name - only show for recruiters */}
                {selectedRole === 'recruiter' && (
                  <div>
                    <label htmlFor="companyName" className="sr-only">Company Name</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        id="companyName"
                        name="companyName"
                        type="text"
                        required
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="Company Name"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Email */}
            <div>
              <label htmlFor="email" className="sr-only">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className={`block w-full pl-10 pr-3 py-2 border ${isStudentEmailInvalid ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'} rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 sm:text-sm`}
                  placeholder={getEmailPlaceholder()}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="sr-only">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading || (!isLogin && !selectedRole)}
              className="group relative flex w-full justify-center py-2 px-3 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign in' : 'Create account'}
            </button>
          </div>
          
          <div className="text-sm text-center">
            <button 
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setMessage('');
                setSelectedRole(null);
                setDetectedUserType(null);
                setEmail('');
                setPassword('');
                setUsername('');
                setFirstName('');
                setLastName('');
                setCompanyName('');
              }} 
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              {isLogin ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
            </button>
          </div>
        </form>

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            {isLogin ? 'New to our platform?' : 'Already have an account?'} 
            <br />
            <span className="text-xs text-gray-400">
              Students use .edu emails • Recruiters use work emails
            </span>
          </p>
        </div>
      </div>
    </div>
  );
} 