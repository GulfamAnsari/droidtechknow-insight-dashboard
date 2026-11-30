
import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import { MusicProvider } from "@/contexts/MusicContext";
import { CastProvider } from "@/contexts/CastContext";
import DashboardLayout from "./components/layout/DashboardLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Articles from "./pages/Articles";
import Feedback from "./pages/Feedback";
import Analytics from "./pages/Analytics";
import Todo from "./pages/Todo";
import Notepad from "./pages/Notepad";
import MyFiles from "./pages/MyFiles";
import Music from "./pages/Music";
import SongsList from "./pages/SongsList";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import FoodTracker from "./pages/FoodTracker";
import ScreenRecorder from "./pages/ScreenRecorder";
import VideoEditorPage from "./pages/VideoEditorPage";
import ExpenseManager from "./pages/ExpenseManager";
import StockNews from "./pages/StockNews";
import StockAlerts from "./pages/StockAlerts";
import VideoMeet from "./pages/VideoMeet";
import PdfEditor from "./pages/PdfEditor";
import TextEditor from "./pages/TextEditor";
import GlobalFloatingPlayer from "./components/music/GlobalFloatingPlayer";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 0,
    },
  },
});

// Error boundary component for QueryClient issues
const QueryErrorBoundary = ({ children }: { children: React.ReactNode }) => {
  try {
    return <>{children}</>;
  } catch (error) {
    console.error('QueryClient error:', error);
    return <div>Loading...</div>;
  }
};

const App = () => {
  // Ensure React is properly initialized before rendering providers
  if (typeof window === 'undefined') {
    return null;
  }

  return (
    <QueryErrorBoundary>
      <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="system" storageKey="ui-theme">
      <AuthProvider>
        <MusicProvider>
         <CastProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            {/* <BrowserRouter basename={"/admin/apps/"}>  */}
            <BrowserRouter> 
              <Routes>
                <Route path="/login" element={<Login />} />
                
                {/* Protected routes */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/" element={<DashboardLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="articles" element={<Articles />} />
                    <Route path="feedback" element={<Feedback />} />
                    <Route path="analytics" element={<Analytics />} />
                    <Route path="todo" element={<Todo />} />
                    <Route path="notepad" element={<Notepad />} />
                    <Route path="myfiles" element={<MyFiles />} />
                    <Route path="food-tracker" element={<FoodTracker />} />
                    <Route path="expense-manager" element={<ExpenseManager />} />
                    <Route path="music" element={<Music />} />
                    <Route path="music/songs" element={<SongsList />} />
                    <Route path="screen-recorder" element={<ScreenRecorder />} />
                    <Route path="video-editor" element={<VideoEditorPage />} />
                    <Route path="stock-news" element={<StockNews />} />
                    <Route path="stock-alerts" element={<StockAlerts />} />
                    <Route path="video-meet" element={<VideoMeet />} />
                    <Route path="pdf-editor" element={<PdfEditor />} />
                    <Route path="text-editor" element={<TextEditor />} />
                  </Route>
                </Route>
                
                <Route path="*" element={<NotFound />} />
              </Routes>
              <GlobalFloatingPlayer />
            </BrowserRouter>
          </TooltipProvider>
         </CastProvider>
        </MusicProvider>
      </AuthProvider>
    </ThemeProvider>
        </QueryClientProvider>
      </QueryErrorBoundary>
    );
  };

export default App;
