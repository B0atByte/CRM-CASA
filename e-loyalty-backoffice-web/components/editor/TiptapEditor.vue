<template>
  <v-card>
    <v-input
      :value="value"
      :rules="rules"
      :disabled="disabled"
      v-bind="$attrs"
      v-on="$listeners"
      hide-details="auto"
      outlined
    >
      <v-row>
        <v-col>
          <!-- ปุ่มต่าง ๆ สำหรับจัดการ editor -->
          <editor-menu-bar v-slot="{ commands, isActive }" :editor="editor">
            <v-sheet class="ProseMirror-Menu">
              <v-btn
                :color="isActive.bold() ? 'primary' : null"
                small
                @click="commands.bold"
                :disabled="disabled"
              >
                <v-icon>mdi-format-bold</v-icon>
              </v-btn>
              <v-btn
                :color="isActive.italic() ? 'primary' : null"
                small
                @click="commands.italic"
                :disabled="disabled"
              >
                <v-icon>mdi-format-italic</v-icon>
              </v-btn>
              <v-btn
                :color="isActive.strike() ? 'primary' : null"
                small
                @click="commands.strike"
                :disabled="disabled"
              >
                <v-icon>mdi-format-strikethrough</v-icon>
              </v-btn>
              <v-btn
                :color="isActive.underline() ? 'primary' : null"
                small
                @click="commands.underline"
                :disabled="disabled"
              >
                <v-icon>mdi-format-underline</v-icon>
              </v-btn>
              <v-btn
                :color="isActive.heading({ level: 1 }) ? 'primary' : null"
                small
                @click="commands.heading({ level: 1 })"
                :disabled="disabled"
              >
                <v-icon>mdi-format-header-1</v-icon>
              </v-btn>
              <v-btn
                :color="isActive.heading({ level: 2 }) ? 'primary' : null"
                small
                @click="commands.heading({ level: 2 })"
                :disabled="disabled"
              >
                <v-icon>mdi-format-header-2</v-icon>
              </v-btn>
              <v-btn
                :color="isActive.heading({ level: 3 }) ? 'primary' : null"
                small
                @click="commands.heading({ level: 3 })"
                :disabled="disabled"
              >
                <v-icon>mdi-format-header-3</v-icon>
              </v-btn>
              <v-btn
                :color="isActive.ordered_list() ? 'primary' : null"
                small
                @click="commands.ordered_list"
                :disabled="disabled"
              >
                <v-icon>mdi-format-list-numbered</v-icon>
              </v-btn>
              <v-btn
                :color="isActive.bullet_list() ? 'primary' : null"
                small
                @click="commands.bullet_list"
                :disabled="disabled"
              >
                <v-icon>mdi-format-list-bulleted</v-icon>
              </v-btn>
              <v-btn
                small
                class="ml-4"
                @click="commands.undo"
                :disabled="disabled"
              >
                <v-icon>mdi-undo</v-icon>
              </v-btn>
              <v-btn small @click="commands.redo" :disabled="disabled">
                <v-icon>mdi-redo</v-icon>
              </v-btn>
            </v-sheet>
          </editor-menu-bar>

          <editor-content :editor="editor" />
        </v-col>
      </v-row>
    </v-input>
  </v-card>
</template>

<script>
import { Editor, EditorContent, EditorMenuBar } from "tiptap";
import {
  HardBreak,
  Bold,
  Italic,
  Strike,
  Underline,
  Heading,
  OrderedList,
  BulletList,
  ListItem,
  History,
} from "tiptap-extensions";

export default {
  components: {
    EditorContent,
    EditorMenuBar,
  },
  name: "TiptapEditor",
  props: {
    value: {
      type: String,
      default: "",
      required: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    rules: {
      type: Array,
    },
    lang: {
      type: String,
    },
  },
  data() {
    return {
      editor: null,
      internalUpdating: false,
    };
  },
  watch: {
    value(newContent) {
      if (this.editor && newContent !== this.editor.getHTML()) {
        this.editor.setContent(newContent);
      }
    },
    disabled() {
      this.editor.setOptions({ editable: !this.disabled });
    },
  },
  mounted() {
    this.editor = new Editor({
      content: this.value,
      editable: !this.disabled,
      onUpdate: () => {
        const val =
          this.editor.getHTML() !== "<p></p>" ? this.editor.getHTML() : "";
        this.$emit("input", val);
      },
      extensions: [
        new HardBreak(),
        new Bold(),
        new Italic(),
        new Strike(),
        new Underline(),
        new Heading(),
        new OrderedList(),
        new BulletList(),
        new ListItem(),
        new History(),
      ],
    });
    this.$nextTick(() => {
      const contentEditableElement = this.editor.view.dom;
      if (contentEditableElement && this.lang) {
        // Add the keydown listener once the element is available
        contentEditableElement.addEventListener(
          "keydown",
          this.lang === "th"
            ? this.$helpers.blockNonTh
            : this.$helpers.blockNonEn
        );
      }
    });
  },
};
</script>

<style>
.font-size-toggle {
  display: flex;
  flex-wrap: wrap;
}
.font-size-toggle .v-btn {
  flex: 1 0 10%; /* Each button takes up 50% of the container width */
}
code {
  background-color: var(--purple-light);
  border-radius: 0.4rem;
  color: var(--black);
  font-size: 0.85rem;
  padding: 0.25em 0.3em;
}
ß

/* Link styles */
a {
  color: var(--purple);
  cursor: pointer;

  /* &:hover {
    color: var(--purple-contrast);
  } */
}

.ProseMirror-Menu .v-btn {
  padding: 0 !important;
  min-width: 28px !important;
}
.ProseMirror-Menu {
  padding: 8px;
  border-bottom: 1px solid #e5e5e5 !important;
}
.ProseMirror {
  min-height: 200px;
  padding: 8px;
}
.ProseMirror:focus {
  outline: 0;
}
.ProseMirror > * {
  margin-bottom: 8px !important;
}
</style>
