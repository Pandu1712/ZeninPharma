import { useState } from 'react';
import { PackageOpen, ShieldCheck } from 'lucide-react';
import CustomerLayout from '../components/layout/CustomerLayout.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import Modal from '../components/ui/Modal.jsx';
import { EmptyState } from '../components/ui/StateFeedback.jsx';
import { useAuthStore } from '../store/useAuthStore.js';
import { useToastStore } from '../store/useToastStore.js';
import api from '../services/api.js';

export default function CustomerDashboardPage({ section = 'profile' }) {
  const { user, setUser } = useAuthStore();
  const toast = useToastStore();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch('/users/profile', { fullName, phone });
      setUser(res.data?.data?.user);
      toast.success('Profile updated', 'Your account details have been saved.');
    } catch (err) {
      toast.error('Update failed', err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <CustomerLayout>
      {section === 'profile' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-paleblue-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h1 className="text-xl font-extrabold text-navy-950">Profile &amp; Account</h1>
                <p className="text-xs text-slate-500">Manage your personal details</p>
              </div>
              <Badge tone={user?.emailVerified ? 'mint' : 'cream'}>
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {user?.emailVerified ? 'Email Verified' : 'Verification Pending'}
              </Badge>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-5 grid gap-4 sm:grid-cols-2">
              <Input
                id="profile-name"
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <Input
                id="profile-phone"
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
              />
              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button type="submit" variant="primary" loading={saving}>
                  Save Changes
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmModalOpen(true)}
                >
                  Account Status
                </Button>
              </div>
            </form>
          </div>

          <Modal
            isOpen={confirmModalOpen}
            onClose={() => setConfirmModalOpen(false)}
            title="Account Status"
          >
            <p className="text-sm text-slate-600">
              Your account is currently <strong>active</strong>. Contact support or use the
              deactivation endpoint if you ever wish to pause your account.
            </p>
            <div className="mt-5 flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setConfirmModalOpen(false)}>
                Close
              </Button>
            </div>
          </Modal>
        </div>
      )}

      {section !== 'profile' && (
        <EmptyState
          icon={PackageOpen}
          title={`No ${section} records yet`}
          description="Your saved records from the database will appear here."
        />
      )}
    </CustomerLayout>
  );
}
