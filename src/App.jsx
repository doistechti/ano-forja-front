import { useMemo, useState } from 'react';
import { forjaData } from './data/forjaData.js';

const DIAS_SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

function readStorage() {
  try {
    return JSON.parse(localStorage.getItem('ano-da-forja-completados')) || {};
  } catch {
    return {};
  }
}

export default function App() {
  const [faseAtual, setFaseAtual] = useState(0);
  const [semanaAtual, setSemanaAtual] = useState(null);
  const [diaAtual, setDiaAtual] = useState(null);
  const [visao, setVisao] = useState('fases');
  const [completados, setCompletados] = useState(readStorage);

  const fase = forjaData.fases[faseAtual];
  const semana = semanaAtual !== null ? fase.semanas[semanaAtual] : null;
  const dia = diaAtual !== null && semana ? semana.dias[diaAtual] : null;

  const totalDias = useMemo(
    () => forjaData.fases.reduce((total, item) => total + item.semanas.length * 7, 0),
    []
  );

  const feitos = Object.values(completados).filter(Boolean).length;
  const progressoGeral = Math.round((feitos / totalDias) * 100);

  function salvarCompletados(next) {
    setCompletados(next);
    localStorage.setItem('ano-da-forja-completados', JSON.stringify(next));
  }

  function toggleCompletado(key) {
    salvarCompletados({ ...completados, [key]: !completados[key] });
  }

  function progressoSemana(semanaNumero) {
    const feitosSemana = DIAS_SEMANA.filter((_, index) => completados[`${semanaNumero}-${index}`]).length;
    return Math.round((feitosSemana / 7) * 100);
  }

  function progressoFase(faseIndex) {
    const item = forjaData.fases[faseIndex];
    const total = item.semanas.length * 7;
    const feitosFase = item.semanas.reduce((acc, sem) => {
      return acc + DIAS_SEMANA.filter((_, index) => completados[`${sem.num}-${index}`]).length;
    }, 0);
    return Math.round((feitosFase / total) * 100);
  }

  function abrirFase(index) {
    setFaseAtual(index);
    setSemanaAtual(null);
    setDiaAtual(null);
    setVisao('semanas');
    window.scrollTo(0, 0);
  }

  function abrirSemana(index) {
    setSemanaAtual(index);
    setDiaAtual(null);
    setVisao('semana');
    window.scrollTo(0, 0);
  }

  function voltarInicio() {
    setVisao('fases');
    setSemanaAtual(null);
    setDiaAtual(null);
    window.scrollTo(0, 0);
  }

  function voltarSemanas() {
    setVisao('semanas');
    setDiaAtual(null);
    window.scrollTo(0, 0);
  }

  return (
    <main className="app">
      <header className="header">
        <div className="brand">
          <span className="brandIcon">🔥</span>
          <div>
            <h1>O Ano da Forja</h1>
            <p>52 semanas para formar um homem de Deus</p>
          </div>
        </div>

        <nav className="breadcrumb">
          <button onClick={voltarInicio}>Início</button>
          {visao !== 'fases' && <span>›</span>}
          {visao !== 'fases' && <button onClick={voltarSemanas}>{fase.nome.split('–')[0].trim()}</button>}
          {visao === 'semana' && semana && <><span>›</span><strong>Semana {semana.num}</strong></>}
        </nav>

        <div className="progressBlock">
          <div className="progressInfo">
            <span>Progresso geral da Forja</span>
            <strong>{progressoGeral}%</strong>
          </div>
          <div className="progressBar"><div style={{ width: `${progressoGeral}%` }} /></div>
        </div>
      </header>

      <section className="container">
        {visao === 'fases' && (
          <div>
            <div className="intro">
              <p>Você está em uma jornada de 52 semanas de formação. Cada fase constrói sobre a anterior. Siga o ritmo — a Forja não é corrida, é caminhada.</p>
            </div>

            {forjaData.fases.map((item, index) => {
              const prog = progressoFase(index);
              return (
                <button className="phaseCard" key={item.id} onClick={() => abrirFase(index)} style={{ '--fase': item.cor }}>
                  <div className="phaseTop">
                    <span className="phaseIcon">{item.icone}</span>
                    <div>
                      <h2>{item.nome}</h2>
                      <p>{item.semanas_range}</p>
                    </div>
                    <strong>{prog}%</strong>
                  </div>
                  <em>{item.subtitulo}</em>
                  <div className="miniBar"><div style={{ width: `${prog}%`, background: item.cor }} /></div>
                </button>
              );
            })}
          </div>
        )}

        {visao === 'semanas' && (
          <div>
            <div className="faseHero" style={{ '--fase': fase.cor }}>
              <span>{fase.icone}</span>
              <div>
                <h2>{fase.nome}</h2>
                <p>{fase.subtitulo}</p>
                <small>{fase.semanas_range}</small>
              </div>
            </div>

            <div className="weekGrid">
              {fase.semanas.map((item, index) => {
                const prog = progressoSemana(item.num);
                return (
                  <button className="weekCard" key={item.num} onClick={() => abrirSemana(index)}>
                    <div>
                      <small>Semana {item.num}</small>
                      <h3>{item.tema}</h3>
                    </div>
                    <p>{item.objetivo}</p>
                    <div className="progressInfo"><span>{prog}% concluído</span></div>
                    <div className="miniBar"><div style={{ width: `${prog}%`, background: fase.cor }} /></div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {visao === 'semana' && semana && (
          <div>
            <article className="weekDetail" style={{ '--fase': fase.cor }}>
              <small>Semana {semana.num}</small>
              <h2>{semana.tema}</h2>
              <blockquote>{semana['versículo']}</blockquote>
              <p>{semana.objetivo}</p>
            </article>

            <div className="daysList">
              {semana.dias.map((item, index) => {
                const key = `${semana.num}-${index}`;
                const feito = !!completados[key];
                const aberto = diaAtual === index;
                return (
                  <div className={`dayCard ${feito ? 'done' : ''}`} key={key}>
                    <button className="dayHeader" onClick={() => setDiaAtual(aberto ? null : index)}>
                      <span>{feito ? '✅' : '○'}</span>
                      <div>
                        <small>{item.dia}</small>
                        <strong>{item.titulo}</strong>
                      </div>
                      <b>{aberto ? '−' : '+'}</b>
                    </button>
                    {aberto && (
                      <div className="dayBody">
                        <p>{item.desc}</p>
                        <button className="completeButton" onClick={() => toggleCompletado(key)}>
                          {feito ? 'Marcar como não concluído' : 'Concluir tarefa'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="navigationButtons">
              {semanaAtual > 0 && <button onClick={() => abrirSemana(semanaAtual - 1)}>‹ Semana anterior</button>}
              {semanaAtual < fase.semanas.length - 1 && <button onClick={() => abrirSemana(semanaAtual + 1)}>Próxima semana ›</button>}
              {semanaAtual === fase.semanas.length - 1 && faseAtual < forjaData.fases.length - 1 && (
                <button onClick={() => abrirFase(faseAtual + 1)}>🔥 Próxima fase ›</button>
              )}
            </div>
          </div>
        )}
      </section>

      <footer className="footer">
        “Deus normalmente não chama os mais preparados.<br />Ele prepara os que atendem ao chamado.”<br />
        <span>O Ano da Forja</span>
      </footer>
    </main>
  );
}
