const HomePage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Welcome to SafeLogin</h1>
        <p className="text-lg text-gray-600">
          This is the foundational structure of your application.
        </p>
        <p className="text-md text-gray-500 mt-2">
          Start building your features in the{' '}
          <code className="bg-gray-200 p-1 rounded">src/domain</code> directory.
        </p>
      </div>
    </div>
  );
};

export default HomePage;
