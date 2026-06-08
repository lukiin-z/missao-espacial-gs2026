import React from 'react';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';

/**
 * Controle de Missão Espacial — App Entry
 * Global Solution 2026.1 — FIAP 3ECR
 *
 * Integrantes:
 *   Lucas Baraldi    — RM 555407
 *   Lucas Zolla      — RM 557952
 *   Vitor Pantarotto — RM 554961
 */
export default function App() {
  return (
    <>
      <StatusBar style="light" backgroundColor="#0A0E1A" />
      <AppNavigator />
    </>
  );
}
