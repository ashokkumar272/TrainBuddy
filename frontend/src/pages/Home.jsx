import React from 'react';
import Hero from '../components/Hero';
import AppLayout from '../components/layout/AppLayout';

const Home = () => {
  return (
    <AppLayout variant="gradient" noPadding>
      <Hero />
    </AppLayout>
  );
};

export default Home;
