import { Outlet } from 'react-router-dom';

export const AppLayout = () => {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* A global header or navigation could go here */}
      <main>
        <Outlet />
      </main>
      {/* A global footer could go here */}
    </div>
  );
};
