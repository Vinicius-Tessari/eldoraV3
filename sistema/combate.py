from sistema.dados import rolar_d20, rolar_d6

def _log(tipo: str, mensagem: str, valor=None, extra: dict | None=None):
    entry = {'tipo': tipo, 'mensagem': mensagem}
    if valor is not None:
        entry['valor'] = valor
    if extra:
        entry.update(extra)
    return entry

class Combate:

    def __init__(self, jogador, inimigo):
        self.jogador = jogador
        self.inimigo = inimigo
        self.turno = 0
        self.em_andamento = True
        self.resultado = 'em_andamento'
        self.turno_jogador = True
        self._ultimo_error = None

    def _sync_resultado(self):
        if not self.jogador.esta_vivo():
            self.em_andamento = False
            self.resultado = 'derrota'
        elif not self.inimigo.esta_vivo():
            self.em_andamento = False
            self.resultado = 'vitoria'

    def iniciar_combate(self) -> dict:
        logs = []
        ji = rolar_d20() + self.jogador.esquiva
        ii = rolar_d20() + self.inimigo.esquiva
        self.turno_jogador = ji >= ii
        logs.append(_log('sistema', f"Iniciativa: {self.jogador.nome} {ji} vs {self.inimigo.nome} {ii}. {('Você age primeiro!' if self.turno_jogador else 'O inimigo age primeiro!')}", valor=ji, extra={'iniciativa_jogador': ji, 'iniciativa_inimigo': ii}))
        self.turno = 1
        while self.em_andamento and self.resultado == 'em_andamento' and (not self.turno_jogador):
            sub = self._executar_turno_inimigo_interno()
            logs.extend(sub['logs'])
        return self._montar_resposta(logs)

    def executar_turno_inimigo(self) -> dict:
        if not self.em_andamento:
            return self._montar_resposta([], erro='Combate já encerrado.')
        if self.turno_jogador:
            return self._montar_resposta([], erro='Ainda é o turno do jogador.')
        sub = self._executar_turno_inimigo_interno()
        if self.em_andamento and self.resultado == 'em_andamento':
            self.turno_jogador = True
        return self._montar_resposta(sub['logs'])

    def _executar_turno_inimigo_interno(self) -> dict:
        logs = []
        logs.append(_log('sistema', f'--- Turno de {self.inimigo.nome} (rodada {self.turno}) ---'))
        logs.extend(self._acao_atacar(self.inimigo, self.jogador))
        self._sync_resultado()
        if self.em_andamento:
            self.turno_jogador = True
        return {'logs': logs}

    def executar_acao_jogador(self, acao: str) -> dict:
        acao = (acao or '').strip().lower()
        mapa = {'atacar': 'atacar', 'usar_pocao': 'usar_pocao', 'fugir': 'fugir'}
        if acao not in mapa:
            return self._montar_resposta([_log('erro', f'Ação inválida: {acao}')], erro='Ação inválida')
        if not self.em_andamento:
            return self._montar_resposta([], erro='Combate já encerrado.')
        if not self.turno_jogador:
            return self._montar_resposta([], erro='Não é o turno do jogador.')
        logs = []
        if mapa[acao] == 'atacar':
            logs.extend(self._acao_atacar(self.jogador, self.inimigo))
        elif mapa[acao] == 'usar_pocao':
            u_logs = self._acao_usar_pocao()
            logs.extend(u_logs)
            if not any((e.get('tipo') == 'cura' for e in u_logs)):
                self._sync_resultado()
                return self._montar_resposta(logs)
        else:
            logs.extend(self._acao_fugir())
        self._sync_resultado()
        if self.resultado == 'fuga':
            self.em_andamento = False
            return self._montar_resposta(logs)
        if not self.em_andamento:
            self.turno_jogador = True
            return self._montar_resposta(logs)
        self.turno_jogador = False
        sub = self._executar_turno_inimigo_interno()
        logs.extend(sub['logs'])
        if self.em_andamento and self.resultado == 'em_andamento':
            self.turno_jogador = True
            self.turno += 1
        return self._montar_resposta(logs)

    def atacar(self) -> dict:
        return self.executar_acao_jogador('atacar')

    def usar_pocao(self) -> dict:
        return self.executar_acao_jogador('usar_pocao')

    def fugir(self) -> dict:
        return self.executar_acao_jogador('fugir')

    def _acao_atacar(self, atacante, defensor) -> list:
        logs = []
        logs.append(_log('sistema', f'{atacante.nome} prepara um ataque contra {defensor.nome}!'))
        ataque_roll = rolar_d20()
        ataque_total = ataque_roll + atacante.poder
        defesa_alvo = defensor.defesa + 10
        logs.append(_log('ataque', f'{atacante.nome} rolou D20={ataque_roll} + Poder {atacante.poder} = {ataque_total} vs Defesa {defesa_alvo}', valor=ataque_roll, extra={'rolagem': ataque_roll, 'total': ataque_total, 'defesa_alvo': defesa_alvo, 'atacante': atacante.nome, 'defensor': defensor.nome}))
        if ataque_roll == 20:
            logs.append(_log('critico', 'Acerto crítico!', valor=20))
            dano = self._calcular_dano(atacante, defensor, critico=True)
            defensor.receber_dano(dano)
            logs.append(_log('dano', f'{defensor.nome} sofre {dano} de dano (crítico)!', valor=dano, extra={'critico': True}))
        elif ataque_roll == 1:
            logs.append(_log('critico', 'Falha crítica! O ataque não causa dano.', valor=1))
        elif ataque_total >= defesa_alvo:
            dano = self._calcular_dano(atacante, defensor, critico=False)
            defensor.receber_dano(dano)
            logs.append(_log('dano', f'{defensor.nome} sofre {dano} de dano.', valor=dano, extra={'critico': False}))
        else:
            logs.append(_log('sistema', f'{atacante.nome} errou o ataque.'))
        return logs

    def _calcular_dano(self, atacante, defensor, critico=False) -> int:
        dado_dano = rolar_d6()
        dano_base = atacante.poder + dado_dano
        dano_final = max(1, dano_base - defensor.defesa)
        if critico:
            dano_final *= 2
        return dano_final

    def _acao_usar_pocao(self) -> list:
        logs = []
        idx = None
        inv = self.jogador.inventario
        for i, item in enumerate(inv):
            lower = item.lower()
            if 'poção' in lower or 'pocao' in lower:
                idx = i
                break
        if idx is None:
            logs.append(_log('erro', 'Você não tem poções utilizáveis.'))
            return logs
        uso = self.jogador.usar_item(idx)
        if not uso.get('ok'):
            logs.append(_log('erro', uso.get('motivo', 'Não foi possível usar o item.')))
            return logs
        logs.append(_log('cura', f"{self.jogador.nome} usa {uso['item']} e recupera {uso['cura']} de vida.", valor=uso['cura']))
        return logs

    def _acao_fugir(self) -> list:
        logs = []
        logs.append(_log('sistema', f'{self.jogador.nome} tenta fugir!'))
        fuga_roll = rolar_d20()
        fuga_total = fuga_roll + self.jogador.esquiva
        logs.append(_log('sistema', f'Teste de fuga: D20={fuga_roll} + Esquiva {self.jogador.esquiva} = {fuga_total} (precisa ≥ 15)', valor=fuga_roll, extra={'total': fuga_total}))
        if fuga_total >= 15:
            logs.append(_log('sistema', 'Fuga bem-sucedida!'))
            self.em_andamento = False
            self.resultado = 'fuga'
            return logs
        logs.append(_log('sistema', 'Falha na fuga! O inimigo contra-ataca!'))
        logs.extend(self._acao_atacar(self.inimigo, self.jogador))
        return logs

    def _montar_resposta(self, logs: list, erro=None) -> dict:
        if erro:
            self._ultimo_error = erro
        return {'estado': self.resultado if self.resultado else 'em_andamento', 'combate_ativo': self.em_andamento, 'jogador': self.jogador, 'inimigo': self.inimigo, 'turno': self.turno, 'turno_jogador': self.turno_jogador, 'logs': logs, 'erro': erro}

def loop_combate_terminal(combate: Combate):
    estado = combate.iniciar_combate()
    _imprimir_logs(estado['logs'])
    while combate.em_andamento and combate.resultado == 'em_andamento':
        if not combate.turno_jogador:
            estado = combate.executar_turno_inimigo()
            _imprimir_logs(estado['logs'])
            continue
        print('\n--- SEU TURNO ---')
        print('1. Atacar\n2. Usar Poção\n3. Fugir')
        escolha = input('Digite o número da ação: ').strip()
        acoes = {'1': 'atacar', '2': 'usar_pocao', '3': 'fugir'}
        acao = acoes.get(escolha)
        if not acao:
            print('Opção inválida.')
            continue
        estado = combate.executar_acao_jogador(acao)
        _imprimir_logs(estado['logs'])
        if estado.get('erro') and escolha == '2':
            continue
    if combate.resultado == 'vitoria':
        msg = f'Vitória! {combate.inimigo.nome} foi derrotado!'
    elif combate.resultado == 'derrota':
        msg = f'Derrota! {combate.jogador.nome} caiu...'
    elif combate.resultado == 'fuga':
        msg = f'{combate.jogador.nome} fugiu do combate!'
    else:
        msg = 'Combate encerrado.'
    exp = combate.inimigo.exp_concedida if combate.resultado == 'vitoria' else 0
    return {'resultado': combate.resultado, 'exp': exp, 'mensagem': msg}

def _imprimir_logs(logs):
    for ev in logs:
        print(ev.get('mensagem', ''))

def simular_combate_rapido(jogador, inimigo):
    c = Combate(jogador, inimigo)
    return loop_combate_terminal(c)
if __name__ == '__main__':
    from entities.jogador import Jogador
    from entities.inimigo import Inimigo
    print('=== TESTE DO SISTEMA DE COMBATE ===\n')
    heroi = Jogador('Aragorn')
    heroi.vida_atual = heroi.vida_maxima
    heroi.adicionar_item('Poção de cura')
    print(f'Jogador: {heroi.nome}')
    print(f'Vida: {heroi.vida_atual}/{heroi.vida_maxima}')
    print('\n' + '=' * 50)
    print('COMBATE 1: CONTRA GOBLIN')
    print('=' * 50)
    goblin = Inimigo.criar_por_categoria(1)
    resultado = simular_combate_rapido(heroi, goblin)
    print(f"\nResultado: {resultado['mensagem']}")
    if resultado['resultado'] == 'vitoria':
        heroi.ganhar_experiencia(resultado['exp'])
    if heroi.esta_vivo():
        print('\n' + '=' * 50)
        print('COMBATE 2: CONTRA ORC')
        print('=' * 50)
        heroi.curar(heroi.vida_maxima)
        orc = Inimigo(2, 0)
        resultado = simular_combate_rapido(heroi, orc)
        print(f"\nResultado: {resultado['mensagem']}")
        if resultado['resultado'] == 'vitoria':
            heroi.ganhar_experiencia(resultado['exp'])
    print('\n' + '=' * 50)
    print('STATUS FINAL DO JOGADOR:')
    heroi.mostrar_status()
