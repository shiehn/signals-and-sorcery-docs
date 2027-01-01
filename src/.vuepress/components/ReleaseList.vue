<script setup>
const releases = typeof __SAS_RELEASE_NOTES__ === 'undefined' ? [] : __SAS_RELEASE_NOTES__
</script>

<template>
  <table>
    <thead><tr><th>Version</th><th>For</th><th>Released</th></tr></thead>
    <tbody>
      <tr v-for="one in releases" :key="one.link">
        <td><a :href="one.link">Lab {{ one.version }}</a></td>
        <td>{{ one.systems.join(', ') }}</td>
        <td><time :datetime="one.date">{{ one.date }}</time></td>
      </tr>
    </tbody>
  </table>
</template>
