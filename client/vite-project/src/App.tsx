import "./App.css";
import Chat from "./components/Chat";

function App() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        backgroundImage:
          "url('https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?q=80&w=2013')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        position: "relative",
      }}
    >
      {/* Dark overlay for better readability */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0, 0, 0, 0.4)",
          zIndex: 0,
        }}
      />

      {/* Satellite logo at top left */}
      <img
        src="/satellite-logo.svg"
        alt="BSCL Satellite"
        style={{
          position: "absolute",
          top: 20,
          left: 20,
          width: 80,
          height: 80,
          zIndex: 10,
          filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.3))",
        }}
      />

      <header
        style={{
          padding: 16,
          background: "rgba(11, 37, 74, 0.85)",
          backdropFilter: "blur(10px)",
          color: "#fff",
          fontWeight: 600,
          fontSize: 20,
          position: "relative",
          zIndex: 1,
        }}
      >
        BSCL Chatbot - Bangladesh Satellite Communication Limited
      </header>
      <main
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
          position: "relative",
          zIndex: 1,
        }}
      >
        <Chat />
      </main>
    </div>
  );
}

export default App;
