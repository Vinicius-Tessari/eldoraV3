class VocacaoBase:

    def __init__(self, nome: str, modificadores: dict):
        self.nome = nome
        self.modificadores = modificadores

    def aplicar_modificadores(self, jogador):
        jogador.poder += self.modificadores.get('poder', 0)
        jogador.defesa += self.modificadores.get('defesa', 0)
        jogador.vida_maxima += self.modificadores.get('vida_maxima', 0)
        jogador.esquiva += self.modificadores.get('esquiva', 0)
        jogador.vida_atual = jogador.vida_maxima

    def __str__(self):
        return self.nome

class Guerreiro(VocacaoBase):

    def __init__(self):
        super().__init__(nome='Guerreiro', modificadores={'poder': 2, 'defesa': 1, 'vida_maxima': 0, 'esquiva': 0})

class Arqueiro(VocacaoBase):

    def __init__(self):
        super().__init__(nome='Arqueiro', modificadores={'poder': 1, 'defesa': 0, 'vida_maxima': 0, 'esquiva': 2})

class Paladino(VocacaoBase):

    def __init__(self):
        super().__init__(nome='Paladino', modificadores={'poder': 1, 'defesa': 2, 'vida_maxima': 1, 'esquiva': 0})

class Ladino(VocacaoBase):

    def __init__(self):
        super().__init__(nome='Ladino', modificadores={'poder': 1, 'defesa': -1, 'vida_maxima': 0, 'esquiva': 2})

class Mago(VocacaoBase):

    def __init__(self):
        super().__init__(nome='Mago', modificadores={'poder': 3, 'defesa': -2, 'vida_maxima': -1, 'esquiva': 1})

class Barbaro(VocacaoBase):

    def __init__(self):
        super().__init__(nome='Bárbaro', modificadores={'poder': 3, 'defesa': 0, 'vida_maxima': 2, 'esquiva': -2})

class Clerigo(VocacaoBase):

    def __init__(self):
        super().__init__(nome='Clérigo', modificadores={'poder': 0, 'defesa': 2, 'vida_maxima': 2, 'esquiva': 0})
VOCACOES = {'guerreiro': Guerreiro, 'arqueiro': Arqueiro, 'paladino': Paladino, 'ladino': Ladino, 'mago': Mago, 'barbaro': Barbaro, 'clerigo': Clerigo}

def criar_vocacao(nome: str):
    nome = nome.lower().strip()
    if nome in VOCACOES:
        return VOCACOES[nome]()
    return Guerreiro()

def listar_vocacoes():
    return list(VOCACOES.keys())
if __name__ == '__main__':
    from entities.jogador import Jogador
    print('=== TESTE DAS VOCAÇÕES ===\n')
    print('Vocações disponíveis:')
    for nome in listar_vocacoes():
        print(f'  - {nome.capitalize()}')
    print('\n' + '=' * 40)
    for nome_vocacao in listar_vocacoes():
        print(f'\n--- Testando {nome_vocacao.capitalize()} ---')
        jogador = Jogador(f'Heroi_{nome_vocacao}')
        print(f'Antes: Poder={jogador.poder}, Defesa={jogador.defesa}, Vida={jogador.vida_maxima}, Esquiva={jogador.esquiva}')
        vocacao = criar_vocacao(nome_vocacao)
        vocacao.aplicar_modificadores(jogador)
        print(f'Depois: Poder={jogador.poder}, Defesa={jogador.defesa}, Vida={jogador.vida_maxima}, Esquiva={jogador.esquiva}')
        print(f'Modificadores: {vocacao.modificadores}')
