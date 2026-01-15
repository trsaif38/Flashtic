
import React, { useState, useEffect, useRef } from 'react';
import TorchScreen from './components/TorchScreen';
import VaultLogin from './components/VaultLogin';
import VaultGallery from './components/VaultGallery';
import VaultSettings from './components/VaultSettings';
import VaultSetup from './components/VaultSetup';
import OnboardingOverlay from './components/OnboardingOverlay';
import { AppState, VaultType, VaultConfig } from './types';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<AppState>(AppState.TORCH);
  const [torchOn, setTorchOn] = useState(false);
  const [activeVault, setActiveVault] = useState<VaultType>(VaultType.REAL);
  const [showOnboarding, setShowOnboarding] = useState(false);
  
  const [vaultConfig, setVaultConfig] = useState<VaultConfig>(() => {
    const saved = localStorage.getItem('flashtic_vault_configs');
    return saved ? JSON.parse(saved) : { 
      real: '1234', 
      fake: '0000', 
      recoveryQuestion: '', 
      recoveryAnswer: '',
      isConfigured: false,
      useBiometrics: false,
      vaultPath: '/Flashtic/Vault'
    };
  });

  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const hasSeenTutorial = localStorage.getItem('flashtic_has_seen_tutorial');
    if (!hasSeenTutorial) {
      setShowOnboarding(true);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('flashtic_vault_configs', JSON.stringify(vaultConfig));
  }, [vaultConfig]);

  useEffect(() => {
    const controlTorch = async (on: boolean) => {
      try {
        if (on) {
          if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
          }
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }
          });
          const track = stream.getVideoTracks()[0];
          await (track as any).applyConstraints({
            advanced: [{ torch: true }]
          });
          streamRef.current = stream;
        } else {
          if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => {
              try { (track as any).applyConstraints({ advanced: [{ torch: false }] }); } catch (e) {}
              track.stop();
            });
            streamRef.current = null;
          }
        }
      } catch (err) {
        console.error("Torch Error:", err);
        setTorchOn(false);
      }
    };
    controlTorch(torchOn);
  }, [torchOn]);

  return (
    <div className="h-screen w-full bg-black transition-colors duration-300 relative overflow-hidden text-white">
      {showOnboarding && <OnboardingOverlay onDismiss={() => {
        setShowOnboarding(false);
        localStorage.setItem('flashtic_has_seen_tutorial', 'true');
      }} />}

      {currentScreen === AppState.TORCH && (
        <TorchScreen 
          isOn={torchOn} 
          setIsOn={setTorchOn} 
          onLongPressLogo={() => {
            if (!vaultConfig.isConfigured) setCurrentScreen(AppState.VAULT_SETUP);
            else setCurrentScreen(AppState.VAULT_LOGIN);
          }} 
        />
      )}

      {currentScreen === AppState.VAULT_SETUP && (
        <VaultSetup 
          onComplete={(cfg) => { setVaultConfig({...cfg, isConfigured: true}); setCurrentScreen(AppState.VAULT_LOGIN); }} 
          onCancel={() => setCurrentScreen(AppState.TORCH)} 
        />
      )}

      {currentScreen === AppState.VAULT_LOGIN && (
        <VaultLogin 
          config={vaultConfig}
          onSuccess={(type) => { setActiveVault(type); setCurrentScreen(AppState.VAULT_GALLERY); }} 
          onCancel={() => setCurrentScreen(AppState.TORCH)} 
          onResetRequested={() => setCurrentScreen(AppState.VAULT_SETUP)}
        />
      )}

      {currentScreen === AppState.VAULT_GALLERY && (
        <VaultGallery 
          vaultType={activeVault}
          onClose={() => setCurrentScreen(AppState.TORCH)} 
          onOpenSettings={() => setCurrentScreen(AppState.VAULT_SETTINGS)}
        />
      )}

      {currentScreen === AppState.VAULT_SETTINGS && (
        <VaultSettings 
          passwords={vaultConfig}
          onUpdate={(p) => setVaultConfig({ ...vaultConfig, ...p })}
          onBack={() => setCurrentScreen(AppState.VAULT_GALLERY)}
        />
      )}
    </div>
  );
};

export default App;
