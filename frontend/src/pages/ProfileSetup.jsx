import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axios';
import { getErrorMessage } from '../utils/getErrorMessage';
import AuthLayout from '../components/layout/AuthLayout';
import { Alert, Button, Input, Textarea } from '../components/ui';

const ProfileSetup = () => {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    profession: '',
    bio: '',
    travelStatus: {
      boardingStation: '',
      destinationStation: '',
      travelDate: null,
      isActive: false,
    },
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;

    setFormData({
      ...formData,
      [e.target.id]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const requiredFields = ['name', 'age', 'profession', 'bio'];
      for (const field of requiredFields) {
        if (!formData[field]) {
          setError(`${field.charAt(0).toUpperCase() + field.slice(1)} is required`);
          setLoading(false);
          return;
        }
      }

      if (formData.bio.length > 200) {
        setError('Bio must be 200 characters or less');
        setLoading(false);
        return;
      }

      const ageNumber = Number(formData.age);
      if (isNaN(ageNumber) || ageNumber <= 0) {
        setError('Please enter a valid age');
        setLoading(false);
        return;
      }

      const profileData = {
        ...formData,
        age: ageNumber,
        profileCompleted: true,
      };

      const response = await axiosInstance.put('/api/users/profile', profileData);

      if (response.data.success) {
        navigate('/search');
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Complete your profile"
      subtitle="Help fellow travelers get to know you before connecting"
    >
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        <span className="h-1.5 flex-1 rounded-full bg-primary-600" />
        <span className="h-1.5 flex-1 rounded-full bg-primary-600" />
        <span className="text-[11px] font-semibold text-primary-700 ml-1">Step 2 of 2</span>
      </div>

      {error && (
        <Alert variant="error" className="mb-4" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            type="text"
            id="name"
            label="Full name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Aarav Mehta"
            containerClassName="sm:col-span-2"
            required
          />

          <Input
            type="number"
            inputMode="numeric"
            id="age"
            label="Age"
            value={formData.age}
            onChange={handleChange}
            placeholder="24"
            min="1"
            required
          />
        </div>

        <Input
          type="text"
          id="profession"
          label="Profession"
          value={formData.profession}
          onChange={handleChange}
          placeholder="e.g. Software Engineer, Student"
          required
        />

        <Textarea
          id="bio"
          label="Short bio"
          value={formData.bio}
          onChange={handleChange}
          placeholder="Share your travel interests, music taste, or favorite train snacks..."
          maxLength={200}
          rows={3}
          className="resize-none"
          hint={`${formData.bio.length}/200 characters`}
          required
        />

        <div className="bg-surface-50 border border-surface-200/70 rounded-xl p-3 flex items-start gap-2.5">
          <svg className="w-4 h-4 text-primary-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-xs text-surface-500 leading-relaxed">
            You can list yourself on any train journey right after completing setup.
          </p>
        </div>

        <Button
          type="submit"
          loading={loading}
          className="w-full !py-3 shadow-glow"
        >
          {loading ? 'Saving profile…' : 'Complete setup'}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default ProfileSetup;
