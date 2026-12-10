import importlib, uz_translate, json, os, sys
importlib.reload(uz_translate)
from uz_translate import tr, tr_expl, translate_question
print(tr('Да'))
print(tr('Нет'))
print(tr('Что означает мигание зеленого сигнала светофора?'))
print(tr_expl('Согласно п. 10–15 ПДД РУз (ПКМ №172 от 12.04.2022). Сигналы светофора обязательны для исполнения; при разрешающем сигнале водитель должен уступить дорогу пешеходам и ТС, завершающим движение.'))
