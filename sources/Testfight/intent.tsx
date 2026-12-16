import { Notification, Script } from "scripting";
import { tf } from "./class/testfight";

(async () => {
  await Promise.all(
    tf.list.map(async (i, index) => {
      if (!i.enabled) return;
      await tf.status(i.id).then(async ({ status }) => {
        if (status) {
          tf.list[index].enabled = false;
          await Notification.schedule({
            title: i.title,
            body: "已释放名额",
            tapAction: {
              type: "openURL",
              url: `https://testflight.apple.com/join/${i.id}`,
            },
          });
        }
      });
    })
  );
  tf.save();
})()
  .catch((e) => console.error(e))
  .finally(Script.exit);
