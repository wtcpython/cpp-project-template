all: $(PROJECT)
{{#isLibrary}}

$(PROJECT): $(OBJS)
	ar rcs $(PROJECT) $(OBJS)

%.o: %{{sourceExtension}}
	$({{compilerVariable}}) $({{flagsVariable}}) -c $< -o $@
{{/isLibrary}}
{{^isLibrary}}

$(PROJECT): $(SRCS)
	$({{compilerVariable}}) $({{flagsVariable}}) -o $(PROJECT) $(SRCS)
{{/isLibrary}}

clean:
	rm -f $(PROJECT){{#isLibrary}} $(OBJS){{/isLibrary}}
