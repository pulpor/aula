import React, { useRef, useEffect, useState } from 'react';
import './App.css';

const opcoesCarros = [
  { nome: 'popular 100cv', potencia: 700 },
  { nome: 'esportivos 250cv', potencia: 1000 },
  { nome: 'supercarro 500cv', potencia: 2500 },
];

const marchas = [0, 20, 40, 70, 110, 160, 240];
const marcadoresVelocidade = [0, 40, 80, 120, 160, 200, 240];
const anguloInicial = 180;
const anguloFinal = 0;
const centroMostrador = 50;
const raioMarcadores = 44;
const raioNumeros = 34;

const calcularPontoNoArco = (indice, total, raio) => {
  const proporcao = total > 1 ? indice / (total - 1) : 0;
  const angulo = anguloInicial + (anguloFinal - anguloInicial) * proporcao;
  const radiano = (angulo * Math.PI) / 180;

  return {
    angulo,
    left: centroMostrador + Math.cos(radiano) * raio,
    top: centroMostrador - Math.sin(radiano) * raio,
  };
};

const Velocimetro = () => {
  const [velocidade, setVelocidade] = useState(0);
  const [potencia, setPotencia] = useState(100);
  const [potenciaPersonalizada, setPotenciaPersonalizada] = useState(100);
  const [usarPotenciaPersonalizada, setUsarPotenciaPersonalizada] = useState(false);
  const [marcha, setMarcha] = useState(0);

  const intervaloAceleracao = useRef(null);
  const intervaloDesaceleracao = useRef(null);
  const intervaloFreio = useRef(null);

  const obterMarchaAtual = (velocidade) => {
    if (velocidade === 0) return 0;
    for (let i = marchas.length - 1; i > 0; i--) {
      if (velocidade >= marchas[i]) return i
    } return 1;
  }

  const iniciarAceleracao = () => {
    if (!intervaloAceleracao.current) {
      clearInterval(intervaloDesaceleracao.current)
      clearInterval(intervaloFreio.current)
      intervaloDesaceleracao.current = null;
      intervaloFreio.current = null;

      intervaloAceleracao.current = setInterval(() => {
        setVelocidade((anterior) => {
          let fatorAceleracao = potencia / 500;
          let incremento = anterior < 80 ? (1 + anterior * 0.02) * fatorAceleracao : 0.5 * fatorAceleracao;
          const novaVelocidade = Math.min(anterior + incremento, 240);
          setMarcha(obterMarchaAtual(novaVelocidade)); return novaVelocidade;
        })
      }, 100)

    }
  };

  const pararAceleracao = () => {
    clearInterval(intervaloAceleracao.current);
    intervaloAceleracao.current = null;
    iniciarDesaceleracao();
  }

  const iniciarDesaceleracao = () => {
    if (!intervaloDesaceleracao.current) {

      clearInterval(intervaloFreio.current)
      intervaloDesaceleracao.current = setInterval(() => {
        setVelocidade((anterior) => {
          const novaVelocidade = Math.max(anterior - 1, 0)
          setMarcha(obterMarchaAtual(novaVelocidade))
          return novaVelocidade
        })
      }, 100)
    }
  }

  const iniciarFreio = () => {
    if (!intervaloFreio.current) {
      clearInterval(intervaloAceleracao.current)
      clearInterval(intervaloDesaceleracao.current)
      intervaloAceleracao.current = null;
      intervaloDesaceleracao.current = null;

      intervaloFreio.current = setInterval(() => {
        setVelocidade((anterior) => {
          const novaVelocidade = Math.max(anterior - 5, 0);
          setMarcha(obterMarchaAtual(novaVelocidade));
          return novaVelocidade;
        })
      }, 50);
    }
  };

  const pararFreio = () => {
    clearInterval(intervaloFreio.current);
    intervaloFreio.current = null;
    iniciarDesaceleracao();
  };

  // efeito p limpar os intervalos ao desmontar o componente
  useEffect(() => {
    return () => {
      clearInterval(intervaloAceleracao.current)
      clearInterval(intervaloDesaceleracao.current)
      clearInterval(intervaloFreio.current)
    }
  }, []);

  return (
    <div className="container">
      <div className="card">
        <h2>Velocímetro</h2>
        <div className="gauge">
          <div className="gauge-markings">
            {marchas.map((marcador, indice) => {
              const ponto = calcularPontoNoArco(indice, marchas.length, raioMarcadores);

              return (
                <div
                  key={indice}
                  className='gauge-mark'
                  style={{
                    left: `${ponto.left}%`,
                    top: `${ponto.top}%`,
                    transform: `translate(-50%, -50%) rotate(${90 - ponto.angulo}deg)`,
                  }}
                />
              );
            })}

            {marcadoresVelocidade.map((marcador, indice) => {
              const ponto = calcularPontoNoArco(indice, marcadoresVelocidade.length, raioNumeros);

              return (
                <div
                  key={marcador}
                  className='gauge-label'
                  style={{
                    left: `${ponto.left}%`,
                    top: `${ponto.top}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  {marcador}
                </div>
              );
            })}

            <div className="gauge-pointer"
              style={{
                transform: `rotate(${180 + 180 * (velocidade / 240)}deg)`
              }} />
          </div>

          <p className="speed">
            {velocidade.toFixed(0)} km/h
          </p>

          <p className="gear">Marcha: {marcha}</p>

          <select onChange={(e) => {
            if (e.target.value === 'custom') {
              setUsarPotenciaPersonalizada(true);
            } else {
              setUsarPotenciaPersonalizada(false);
              setPotencia(Number(e.target.value))
            }
          }}>
            <option value="custom">Personalizado</option>
            {opcoesCarros.map((carro) => (
              <option key={carro.nome} value={carro.potencia.toString()}> 
                {carro.nome} 
              </option>
            ))}
          </select>

          {usarPotenciaPersonalizada && (
            <input type="number" 
              placeholder='Digite a potência cv' 
              value={potenciaPersonalizada} 
              onChange={(e) => {
                setPotenciaPersonalizada(Number(e.target.value));
                setPotencia(Number(e.target.value));
            }} />
          )}

          <div className="buttons">
            <button className="accelerate" onMouseDown={iniciarAceleracao} onMouseUp={pararAceleracao} onMouseLeave={pararAceleracao}>
              Acelerar
            </button>

            <button className="break" onMouseDown={iniciarFreio} onMouseUp={pararFreio} onMouseLeave={pararFreio}>
              Frear
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Velocimetro;