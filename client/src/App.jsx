import AppRoutes from './routes/AppRoutes';
import { useSocket } from './hooks/useSocket';
import { ThemeProvider } from './context/ThemeContext';

function App() {
  useSocket();
  return (
    <ThemeProvider>
      <div className="App">
        <AppRoutes />
      </div>
    </ThemeProvider>
  );
}

export default App;
