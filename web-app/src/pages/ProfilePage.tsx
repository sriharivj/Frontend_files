import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Edit3, Save, User, Info, LogOut } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';
import { authService } from '../services/authService';
import { extractErrorMessage, resolveMediaUrl } from '../services/apiClient';

export const ProfilePage: React.FC = () => {
  const { userEmail, isGuest, profile, refreshProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name || '');
    setPhoneNumber(profile?.phone_number || '');
    setPhotoPreview(resolveMediaUrl(profile?.profile_photo));
  }, [profile]);

  const handlePhotoChange = (file: File | undefined) => {
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail) return;
    setSaving(true);
    try {
      await authService.saveProfile({
        email: userEmail,
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        profilePhoto: photoFile,
      });
      await refreshProfile();
      setEditing(false);
      setPhotoFile(null);
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="text-sm text-slate-500">Manage your account information and preferences.</p>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="h-18 w-18 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center overflow-hidden">
                {photoPreview ? (
                  <img src={photoPreview} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  <User className="h-8 w-8 text-[#3F51B5]" />
                )}
              </div>
              {editing && (
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 rounded-full bg-[#3F51B5] p-1.5 text-white shadow-md hover:bg-[#303F9F] cursor-pointer"
                  aria-label="Change profile photo"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              )}
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoChange(e.target.files?.[0])}
              />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {isGuest ? 'Guest User' : fullName || 'FIR Clarity User'}
              </h2>
              <p className="text-sm text-slate-500">{isGuest ? 'guest@example.com' : userEmail}</p>
            </div>
          </div>

          {!isGuest && !editing && (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
              <Edit3 className="h-4 w-4" />
              Edit Profile
            </Button>
          )}
        </div>

        {isGuest ? (
          <div className="pt-5 text-sm text-slate-600 space-y-4">
            <p>You are browsing in Guest mode. Sign in or register to save your profile and FIR history.</p>
            <Button
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              Sign In / Register
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="pt-5 space-y-4">
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={!editing}
              placeholder="Enter your full name"
            />
            <Input label="Email Address" value={userEmail || ''} disabled />
            <Input
              label="Phone Number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={!editing}
              placeholder="Enter your phone number"
            />

            {editing && (
              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditing(false);
                    setFullName(profile?.full_name || '');
                    setPhoneNumber(profile?.phone_number || '');
                    setPhotoFile(null);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={saving}>
                  <Save className="h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            )}
          </form>
        )}
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="hover:border-[#3F51B5]/50 transition-all">
          <button
            type="button"
            onClick={() => navigate('/about')}
            className="w-full flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#3F51B5]">
              <Info className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 text-sm">About FIR Simplified</p>
              <p className="text-xs text-slate-500">Version 1.0.0 &amp; Privacy Info</p>
            </div>
          </button>
        </Card>

        <Card className="hover:border-red-300 transition-all">
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
            className="w-full flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <LogOut className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-red-600 text-sm">Logout</p>
              <p className="text-xs text-slate-500">Sign out of this session</p>
            </div>
          </button>
        </Card>
      </div>
    </div>
  );
};
