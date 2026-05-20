import random
from sistema.dados import rolar_d20

class DesafioBase:

    def __init__(self, nome: str, descricao: str):
        self.nome = nome
        self.descricao = descricao

    def executar(self, jogador):
        raise NotImplementedError('Cada desafio deve implementar seu próprio método executar')

    def __str__(self):
        return f'{self.nome}: {self.descricao}'

class DesafioBau(DesafioBase):
    ID_FACIL = 1
    ID_MEDIO = 2
    ID_DIFICIL = 3
    DIFICULDADES = {1: {'nome': 'Baú Simples', 'descricao': 'Um baú velho e enferrujado, parece fácil de abrir', 'dificuldade': 5, 'recompensa': 'Poção Pequena', 'recompensa_exp': 20}, 2: {'nome': 'Baú Reforçado', 'descricao': 'Um baú de madeira nobre com fechadura resistente', 'dificuldade': 10, 'recompensa': 'Poção de Cura', 'recompensa_exp': 50}, 3: {'nome': 'Baú Élfico', 'descricao': 'Um baú antigo com mecanismos complexos e runas de proteção', 'dificuldade': 15, 'recompensa': 'Poção Grande', 'recompensa_exp': 100}}

    def __init__(self, id_dificuldade: int):
        if id_dificuldade not in self.DIFICULDADES:
            id_dificuldade = self.ID_FACIL
        dados = self.DIFICULDADES[id_dificuldade]
        super().__init__(nome=dados['nome'], descricao=dados['descricao'])
        self.id_dificuldade = id_dificuldade
        self.dificuldade = dados['dificuldade']
        self.recompensa = dados['recompensa']
        self.recompensa_exp = dados['recompensa_exp']
        self.tentativas_restantes = 3
        self.aberto = False

    def rolar_tentativa(self, jogador) -> dict:
        logs = []
        if self.aberto:
            return {'resultado': 'ja_aberto', 'rolagem': None, 'sucesso': True, 'tentativas_restantes': self.tentativas_restantes, 'recompensa': self.recompensa, 'xp_ganho': 0, 'logs': [_log('sistema', 'Este baú já foi aberto.')], 'progressao': None}
        if self.tentativas_restantes <= 0:
            return {'resultado': 'sem_tentativas', 'rolagem': None, 'sucesso': False, 'tentativas_restantes': 0, 'recompensa': None, 'xp_ganho': 0, 'logs': [_log('erro', 'Não há tentativas restantes.')], 'progressao': None}
        rolagem = rolar_d20()
        logs.append(_log('sistema', f'Tentativa no baú: D20 = {rolagem} (meta ≥ {self.dificuldade})', valor=rolagem))
        if rolagem >= self.dificuldade:
            self.aberto = True
            jogador.adicionar_item(self.recompensa)
            prog = jogador.ganhar_experiencia(self.recompensa_exp)
            logs.append(_log('xp', f'XP ganho: {self.recompensa_exp}', valor=self.recompensa_exp))
            logs.append(_log('sistema', f'Recompensa: {self.recompensa}'))
            return {'resultado': 'sucesso', 'rolagem': rolagem, 'sucesso': True, 'tentativas_restantes': self.tentativas_restantes, 'recompensa': self.recompensa, 'xp_ganho': self.recompensa_exp, 'logs': logs, 'progressao': prog}
        self.tentativas_restantes -= 1
        logs.append(_log('sistema', 'Falha ao abrir o baú.'))
        return {'resultado': 'falha', 'rolagem': rolagem, 'sucesso': False, 'tentativas_restantes': self.tentativas_restantes, 'recompensa': None, 'xp_ganho': 0, 'logs': logs, 'progressao': None}

    def executar(self, jogador):
        print(f'\n{self.nome}')
        print(self.descricao)
        print(f'Dificuldade: {self.dificuldade} (precisa tirar {self.dificuldade} ou mais no D20)')
        print(f'Tentativas: {self.tentativas_restantes}')
        print(f'Recompensa: {self.recompensa} + {self.recompensa_exp} XP')
        while self.tentativas_restantes > 0 and (not self.aberto):
            print(f'\n--- Tentativa {4 - self.tentativas_restantes}/3 ---')
            input('Pressione ENTER para rolar o D20...')
            r = self.rolar_tentativa(jogador)
            for ev in r.get('logs', []):
                print(ev.get('mensagem', ''))
            if r['resultado'] == 'sucesso':
                return {'resultado': 'sucesso', 'exp': self.recompensa_exp, 'recompensa': self.recompensa, 'mensagem': f'Você abriu o baú! Ganhou {self.recompensa} e {self.recompensa_exp} XP!'}
        if not self.aberto:
            print('\nVocê não conseguiu abrir o baú...')
            return {'resultado': 'falha', 'exp': 0, 'recompensa': None, 'mensagem': 'Suas tentativas acabaram. O baú permanece fechado.'}
        return {'resultado': 'sucesso', 'exp': self.recompensa_exp, 'recompensa': self.recompensa, 'mensagem': f'Você abriu o baú! Ganhou {self.recompensa} e {self.recompensa_exp} XP!'}

    @classmethod
    def criar_aleatorio(cls):
        id_escolhido = random.choice([cls.ID_FACIL, cls.ID_MEDIO, cls.ID_DIFICIL])
        return cls(id_escolhido)

    @classmethod
    def criar_por_nivel(cls, nivel_jogador: int):
        if nivel_jogador <= 2:
            ids = [cls.ID_FACIL] * 6 + [cls.ID_MEDIO] * 3 + [cls.ID_DIFICIL] * 1
        elif nivel_jogador <= 4:
            ids = [cls.ID_FACIL] * 3 + [cls.ID_MEDIO] * 5 + [cls.ID_DIFICIL] * 2
        else:
            ids = [cls.ID_FACIL] * 2 + [cls.ID_MEDIO] * 4 + [cls.ID_DIFICIL] * 4
        id_escolhido = random.choice(ids)
        return cls(id_escolhido)

def _log(tipo: str, mensagem: str, valor=None):
    e = {'tipo': tipo, 'mensagem': mensagem}
    if valor is not None:
        e['valor'] = valor
    return e
DESAFIOS = {'bau': DesafioBau}

def criar_desafio(tipo: str, **kwargs):
    tipo = tipo.lower().strip()
    if tipo in DESAFIOS:
        return DESAFIOS[tipo](**kwargs)
    return DesafioBau(DesafioBau.ID_FACIL)
if __name__ == '__main__':
    from entities.jogador import Jogador
    print('=== TESTE DO DESAFIO DO BAÚ ===\n')
    heroi = Jogador('Aragorn')
    print(f'Jogador: {heroi.nome}')
    bau_facil = DesafioBau(DesafioBau.ID_FACIL)
    resultado = bau_facil.executar(heroi)
    print(f"\nResultado: {resultado['mensagem']}")
