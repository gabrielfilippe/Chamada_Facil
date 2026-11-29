import { describe, expect, it } from 'vitest';
import { criarCodigoDisciplina } from '../../src/domain/CodigoDisciplina';
import { criarCoordenadaGeografica } from '../../src/domain/CoordenadaGeografica';
import { criarDistanciaMetros } from '../../src/domain/DistanciaMetros';
import { criarPesoAulas } from '../../src/domain/PesoAulas';
import { gerarCodigoDisciplina } from '../../src/utils/gerarCodigoDisciplina';
import { calcularDistanciaEmMetros } from '../../src/utils/calcularDistanciaEmMetros';

describe('objetos de valor', () => {
  it('rejeita latitude e longitude fora do intervalo', () => {
    expect(() => criarCoordenadaGeografica(91, 0)).toThrow();
    expect(() => criarCoordenadaGeografica(0, -181)).toThrow();
    expect(() => criarCoordenadaGeografica(Number.NaN, 0)).toThrow();
  });

  it('rejeita distância negativa', () => {
    expect(() => criarDistanciaMetros(-1)).toThrow();
  });

  it('aceita apenas pesos de 1 a 4', () => {
    expect(criarPesoAulas(4)).toBe(4);
    expect(() => criarPesoAulas(0)).toThrow();
    expect(() => criarPesoAulas(5)).toThrow();
  });

  it('normaliza o código digitado para maiúsculas e valida o formato', () => {
    expect(criarCodigoDisciplina('  ab12cd ')).toBe('AB12CD');
    expect(() => criarCodigoDisciplina('ABC')).toThrow();
    expect(() => criarCodigoDisciplina('AB12C!')).toThrow();
  });

  it('gera códigos bem formados e sem caracteres ambíguos', () => {
    for (let tentativa = 0; tentativa < 200; tentativa++) {
      expect(gerarCodigoDisciplina()).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    }
  });
});

describe('calcularDistanciaEmMetros (Haversine)', () => {
  it('devolve zero para o mesmo ponto', () => {
    const ponto = criarCoordenadaGeografica(-23.55, -46.63);
    expect(calcularDistanciaEmMetros(ponto, ponto)).toBe(0);
  });

  it('calcula ~111 km para 1 grau de latitude', () => {
    const origem = criarCoordenadaGeografica(0, 0);
    const destino = criarCoordenadaGeografica(1, 0);
    expect(calcularDistanciaEmMetros(origem, destino)).toBeCloseTo(111_195, -2);
  });

  it('calcula ~50 m para um deslocamento curto', () => {
    const origem = criarCoordenadaGeografica(-23.5505, -46.6333);
    // 0,00045 grau de latitude ≈ 50 m
    const destino = criarCoordenadaGeografica(-23.5505 + 0.00045, -46.6333);
    expect(calcularDistanciaEmMetros(origem, destino)).toBeGreaterThan(49);
    expect(calcularDistanciaEmMetros(origem, destino)).toBeLessThan(51);
  });
});
