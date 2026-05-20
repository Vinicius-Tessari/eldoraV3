from entities.entidade import Entidade
from sistema.progressao import Progressao
POCOES_CURA = {'poção pequena': 5, 'poção de cura': 10, 'poção grande': 20}

def _normalizar_nome_item(nome: str) -> str:
    return nome.strip().lower()

class Jogador(Entidade):

    def __init__(self, nome: str):
        super().__init__(nome=nome, poder=3, defesa=2, vida_maxima=10, esquiva=2)
        self.nivel = 1
        self.experiencia = 0
        self.raca = None
        self.vocacao = None
        self.inventario = []
        self.xp_proximo_nivel = Progressao.xp_para_proximo_nivel(self.nivel)

    def ganhar_experiencia(self, quantidade: int) -> dict:
        if quantidade <= 0:
            return {'xp_ganho': 0, 'niveis_subidos': 0, 'niveis_alcancados': []}
        self.experiencia += quantidade
        niveis_antes = self.nivel
        niveis_alcancados = []
        while Progressao.pode_subir_nivel(self.experiencia, self.nivel):
            self._subir_um_nivel()
            niveis_alcancados.append(self.nivel)
        return {'xp_ganho': quantidade, 'niveis_subidos': len(niveis_alcancados), 'niveis_alcancados': niveis_alcancados, 'nivel_anterior': niveis_antes}

    def _subir_um_nivel(self):
        xp_necessaria = Progressao.xp_para_proximo_nivel(self.nivel)
        self.experiencia -= xp_necessaria
        self.nivel += 1
        self.poder = Progressao.calcular_novos_atributos(self.poder)
        self.defesa = Progressao.calcular_novos_atributos(self.defesa)
        self.vida_maxima = Progressao.calcular_novos_atributos(self.vida_maxima)
        self.esquiva = Progressao.calcular_novos_atributos(self.esquiva)
        self.vida_atual = self.vida_maxima
        self.xp_proximo_nivel = Progressao.xp_para_proximo_nivel(self.nivel)

    def aplicar_raca(self, modificadores: dict):
        self.poder += modificadores.get('poder', 0)
        self.defesa += modificadores.get('defesa', 0)
        self.vida_maxima += modificadores.get('vida_maxima', 0)
        self.esquiva += modificadores.get('esquiva', 0)
        self.vida_atual = self.vida_maxima

    def aplicar_vocacao(self, modificadores: dict):
        self.poder += modificadores.get('poder', 0)
        self.defesa += modificadores.get('defesa', 0)
        self.vida_maxima += modificadores.get('vida_maxima', 0)
        self.esquiva += modificadores.get('esquiva', 0)
        self.vida_atual = self.vida_maxima

    def adicionar_item(self, item: str):
        self.inventario.append(item)

    def remover_item(self, item: str) -> bool:
        if item in self.inventario:
            self.inventario.remove(item)
            return True
        return False

    def cura_para_item(self, nome_item: str) -> int | None:
        chave = _normalizar_nome_item(nome_item)
        return POCOES_CURA.get(chave)

    def usar_item(self, indice: int) -> dict:
        if not 0 <= indice < len(self.inventario):
            return {'ok': False, 'motivo': 'Índice inválido'}
        item = self.inventario[indice]
        cura = self.cura_para_item(item)
        if cura is None:
            return {'ok': False, 'motivo': 'Item não pode ser usado assim', 'item': item}
        real = self.curar(cura)
        self.remover_item(item)
        return {'ok': True, 'item': item, 'cura': real, 'cura_tentada': cura}

    def mostrar_status(self):
        print(f'\n=== STATUS DO JOGADOR ===')
        print(f'Nome: {self.nome}')
        print(f'Nível: {self.nivel}')
        print(f'XP: {self.experiencia}/{self.xp_proximo_nivel}')
        print(f'Vida: {self.vida_atual}/{self.vida_maxima}')
        print(f'Poder: {self.poder}')
        print(f'Defesa: {self.defesa}')
        print(f'Esquiva: {self.esquiva}')
        print(f'Raça: {self.raca}')
        print(f'Vocação: {self.vocacao}')
        print(f'Itens: {len(self.inventario)}')
        print('=========================\n')

    def mostrar_inventario(self):
        if not self.inventario:
            print('Inventário vazio.')
            return
        print('\n=== INVENTÁRIO ===')
        for i, item in enumerate(self.inventario):
            print(f'{i + 1}. {item}')
        print('==================\n')
if __name__ == '__main__':
    heroi = Jogador('Aragorn')
    heroi.mostrar_status()
    heroi.ganhar_experiencia(50)
    heroi.mostrar_status()
    heroi.ganhar_experiencia(60)
    heroi.mostrar_status()
    heroi.adicionar_item('Poção de cura')
    heroi.adicionar_item('Espada longa')
    heroi.mostrar_inventario()
    r = heroi.usar_item(0)
    print(r)
    heroi.mostrar_inventario()
