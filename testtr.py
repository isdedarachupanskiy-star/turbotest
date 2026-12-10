import json, os, sys, importlib, uz_translate
importlib.reload(uz_translate)
from uz_translate import tr, tr_expl, translate_question

# test
print(tr('Да'))
print(tr('Нет'))
print(tr('Что означает мигание зеленого сигнала светофора?'))
print(tr('Разрешено ли водителю ставить автомобиль на стоянку в указанном месте?'))
print(tr_expl('Согласно п. 10–15 ПДД РУз (ПКМ №172 от 12.04.2022). Сигналы светофора обязательны для исполнения; при разрешающем сигнале водитель должен уступить дорогу пешеходам и ТС, завершающим движение.'))
