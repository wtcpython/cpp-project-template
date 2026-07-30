PROJECT := {{#isLibrary}}lib{{/isLibrary}}{{projectName}}{{#isLibrary}}.a{{/isLibrary}}
{{compilerVariable}} := {{compiler}}
{{flagsVariable}} := -std={{standardFlag}} -O2 -Wall{{#isLibrary}} -fPIC{{/isLibrary}}
SRCS := {{{sourceFile}}}
{{#isLibrary}}
OBJS := $(SRCS:{{sourceExtension}}=.o)
{{/isLibrary}}
